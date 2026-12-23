/* Tests for shared/answers.js: does a text use a word, is an answer right?
   Run: node tools/answers_test.js */
global.window = global;
global.FR = {};
require('../shared/answers.js');
const { matchWord, check, expand, sound } = global.FR.answers;
let n = 0, bad = 0;
const ok = (is, what) => { n++; if (!is) { bad++; console.log('  - ' + what); } };
const verb = (word, text, yes = true) => ok(matchWord({ en: 'to x' }, word, text) === yes, `${word} ${yes ? 'not found' : 'wrongly found'} in: ${text}`);

verb('postuler à', 'Je postule au poste.');
verb('disposer de', "Nous disposons d'une heure.");
verb('être chargé de', "J'ai toujours été chargée des clients.");
verb('être responsable de', 'Je suis responsable de tout un étage.');
verb('faire preuve de', 'Elle a déjà fait preuve de patience.');
verb('avoir droit à', 'Vous avez droit aux congés.');
verb('se charger de', "Je me charge de l'envoi.");
verb('tenir compte de', 'Il faut tenir compte du prix ; nous en avons bien tenu compte de.');
verb('mettre fin à', 'Nous avons mis fin au contrat.');
verb('tourner', 'Vous tournez à gauche.');
verb('se lever', 'Nous nous levons tôt.');
verb('être chargé de', 'Le camion est lourd.', false);
verb('faire preuve de', "J'ai la preuve de sa bonne foi.", false);
verb('avoir accès à', 'Un accès à la mer.', false);
verb('commettre une erreur', 'Il a commis une erreur.');
verb('prendre une décision', 'Nous avons pris cette décision hier.');
verb('prendre une décision', 'Il faudra prendre de grandes décisions.');
verb('mener à bien', 'Elle a mené le projet à bien.');
verb('mettre en œuvre', 'Nous avons mis ce plan en œuvre.');
verb('mettre en garde', 'Je vous mets en garde.');
verb('démentir une rumeur', 'Nous démentons cette rumeur.');
verb('prendre une décision', 'Il a pris le train, puis une décision est tombée.', false);
verb('mener à bien', 'Elle va bien.', false);
ok(matchWord({ en: 'the task' }, 'la tâche', 'Trois tâches par jour.'), 'plural of a noun');
ok(matchWord({ en: 'faulty' }, 'défectueux', 'Une pièce défectueuse.'), 'feminine in -euse');
ok(!matchWord({ en: 'the task' }, 'la tâche', 'Il se fâche.'), 'another word');

// Is a word used in a text? Phrases, elisions, verb stems, reflexive verbs
const uses = (fr, en, text, yes = true, forms) => ok(matchWord({ fr, en, forms }, fr, text) === yes, `${fr} ${yes ? 'not found' : 'wrongly found'} in: ${text}`);
uses("d'abord", 'first', 'D’abord, je mange.');
uses("d'abord", 'first', 'Je mange abord.', false);
uses("s'habiller", 'to get dressed', 'Nous nous habillons.');
uses('se brosser les dents', 'to brush your teeth', 'Je me brosse les dents.');
uses("à l'heure", 'on time', "Il est à l'heure.");
uses('la fleur', 'the flower', 'Des fleurs rouges.');
uses('être', 'to be', 'Toi et moi.', false);
uses('aller', 'to go', 'Je vais au marché.', true, ['vais']);
uses('il y a', 'there is', 'Il y a un chat.');

// Is an answer right? 'ok', 'accent' (right, but look at the accents) or something else
const q = { fr: "J'ai froid et faim.", ok: ['On a [froid/faim]'] };
const says = (text, item, s, what) => ok(check(text, item).s === s, `${what}: "${text}" gives ${check(text, item).s}, not ${s}`);
says("j'ai froid et faim", q, 'ok', 'capitals and full stops do not count');
says('J’ai froid et faim !', q, 'ok', 'a curly apostrophe and another mark');
says('on a faim', q, 'ok', 'an accepted variant');
ok(check('jai froid et faim', q).s !== 'ok', 'a missing apostrophe counts as right');
says('fatigue', { fr: 'fatigué' }, 'accent', 'a missing accent');
ok(expand('a [b/c] (d)').length === 4, 'choices and optional words give every variant');
ok(sound('fatiguée') === sound('fatigués'), 'endings that sound the same');
ok(sound('il y a 4 étages') === sound('il y a quatre étages'), 'a number in digits, as speech recognition writes it');

// Connectors counted after a round of talking: every one that the plan teaches, however it is run together
FR.speechText = FR.voice = FR.mic = {};
require('../shared/talk.js');
const { linksIn } = global.FR.talk;
const said = (text, ...links) => ok(links.every(x => linksIn(text).includes(x)), `connectors in "${text}": ${linksIn(text).join(', ') || 'none'}, not ${links.join(', ')}`);
said("Avec le recul, c'était évitable.", 'avec le recul');
said("À peine était-il assis qu'on l'a appelé.", 'à peine … que');
said("En l'absence d'argent, on marche.", "en l'absence de");
said('Quelle que soit la raison, je reste.', 'quel que soit');
said('Compte tenu du prix, non.', 'compte tenu de');
said('grâce aux voisins et à cause des travaux', 'grâce à', 'à cause de');
said('au cas où il pleuvrait', 'au cas où');
ok(!linksIn('Il aime le café aussi.').length, 'a connector found where there is none');
const taught = [], walk = o => { if (o && typeof o === 'object') { if (Array.isArray(o.conn)) taught.push(...o.conn); Object.values(o).forEach(walk); } };
const { SYLLABUS, ROADMAP } = require('./plan.js'); walk(SYLLABUS); walk(ROADMAP);
ok(taught.length > 100, 'the plan names its connectors');
[...new Set(taught)].filter(x => !['aussi', 'lequel', 'd’ici'].includes(x)).forEach(x => ok(linksIn(`oui ${x.replace(' … ', ' bien ')} voilà`).length, `Talk does not count the connector "${x}"`));

console.log(bad ? `answers: ${bad} of ${n} failed` : `answers: OK (${n} checks)`);
process.exit(bad ? 1 : 0);
