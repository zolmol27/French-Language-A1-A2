/* Tests for shared/answers.js: does a text use a word, is an answer right?
   Run: node tools/answers_test.js */
global.window = global;
global.FR = {};
require('../shared/answers.js');
const { matchWord, check } = global.FR.answers;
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
ok(typeof check === 'function', 'check is missing');

console.log(bad ? `answers: ${bad} of ${n} failed` : `answers: OK (${n} checks)`);
process.exit(bad ? 1 : 0);
