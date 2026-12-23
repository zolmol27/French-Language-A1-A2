/* ==========================================================================
   Prompt generator: writes the request that builds a chapter.

   The roadmap page calls Prompts.chapter(n, wishes, built) and shows the text,
   ready to copy into a new Claude chat with the folder attached. The prompt
   carries everything a new chat needs: the chapter's plan from roadmap.js, the
   level checklist items it covers, what earlier chapters taught, the content
   rules, the file format, and the quality-assurance steps to finish with.

   To change what every future chapter must contain, edit RULES or QA below.
   ========================================================================== */
window.Prompts = (function () {
'use strict';
const R = () => window.ROADMAP, LV = id => window.LEVELS.find(x => x.id === id), SYL = () => window.SYLLABUS || {};

// Rules every chapter follows. tools/check.js enforces the measurable ones.
const RULES = `CONTENT RULES
Story
- Original and playful: a small mystery or surprise, real dialogue in « » and —, characters with a personality, and a warm or funny ending. Characters from earlier chapters may come back.
- Exactly 2 pages of about 250 to 300 words each (fewer when there are many short dialogue lines; the checker allows 240 to 400), so each page fills an A4 sheet when printed without spilling over; the browser test measures this.
- Use this chapter's grammar many times, naturally. For each grammar card, list in "targets" at least 3 forms of that rule that appear in the story.
- Reuse at least 10 words from earlier chapters (60 in a review chapter), so learners meet them again.
- Every word shows its meaning on hover: write [French|English|Hungarian] around phrases that only make sense together (il y a, à côté de, est-ce que), and put every other word in "dict" as "word":["English","Hungarian"], lower case, split at apostrophes ("l'", "j'", "n'").
- Level: keep to the story language given under THIS CHAPTER. New grammar beyond the chapter goes in a [French|English|Hungarian] phrase.

Words
- 40 new words in 5 groups of 8, all in the story and none taught in an earlier chapter: nouns with their article, verbs in the infinitive (English starts with "to "), adjectives in the masculine. "forms": the other forms in the story; "ok": other accepted answers; "note" {en,hu} optional; quiet:true for a word on almost every line (être, avoir), so it isn't underlined everywhere.
- No English or Hungarian meaning twice. At least 12 single words of 3 to 11 letters (for the crossword).

Grammar
- One rule card per grammar point in the plan, in the plan's order: a title and 2 to 4 plain sentences in English and Hungarian, a table (write *word* to show it in red), 3 or 4 examples, and a drill of 5 sentences with one gap each.

Games (make them fun and different from the previous chapter)
- 2 "sort into boxes" games of 8 to 12 items about this chapter's grammar.
- 1 or 2 dialogues of 5 to 8 lines to put in order: an everyday conversation that uses the chapter's language (ordering, asking the way, inviting …), with a speaker name for each line.
- 8 "spot the mistake" sentences with exactly one wrong word each: the typical mistake a learner makes with this grammar, with a short "why".
- 8 true-or-false statements in French about the story: 3 to 5 true, the rest false with a "why".
- The memory game is made automatically from the 40 words.

Exercises
- 10 word partners with a word bank (pairs), 12 new everyday sentences with one gap (gaps), 10 sentences of 5 to 9 words to put in order with only one natural order (build), 12 new sentences to translate (translate), 6 short sentences copied word for word from the story (fromStory), 3 writing tasks with 6 words each from the list and an example answer of 45 to 80 words that uses all six (write).
- No French sentence twice across the exercises.
- The learner always goes from English or Hungarian into French, never the reverse.
- Hungarian has no "he" or "she": in translate and fromStory, add (nő) or (férfi) to the Hungarian when the French depends on it, and (magázva) or Ön where French uses vous to one person. Mark the English the same way: (a woman), (polite), (to a friend).
- Accept every common correct variant in "ok": [a/b] means either, (a) means optional. Think of what a learner might rightly write (on / nous, tu / vous, word order).
- Straight apostrophes (') in the data.

Listening (A2 chapters and up: practice for the exam named under THIS CHAPTER)
- 3 or 4 short documents of different kinds: an announcement (station, shop, museum), a voicemail, a radio item (news, advert, interview) and an everyday conversation. each of the length given under THIS CHAPTER, natural spoken French, with one speaker name per line ("who"); each speaker keeps one voice.
- Each document: "kind" and "setting" in English and Hungarian (where you are, who speaks), lines with their meaning, and 3 or 4 multiple-choice questions in French (q, with en and hu), 3 options each and "a", the index of the right one. Ask about times, places, numbers, reasons and opinions, as the exam does; at least 10 questions in all, with the right answer in different positions.
- Use this chapter's grammar and some of its 40 words in the documents, but not the story's sentences.
- 5 dictation sentences of 5 to 14 words that use the chapter's grammar.`;

const REVIEW = `THIS IS A CHALLENGE-AND-REVIEW CHAPTER
- The story brings back characters and places from the whole level, and uses the grammar of every chapter of the level.
- At least 30 of the 40 words come from earlier chapters of the level (the ones learners most often forget); up to 10 are new.
- One review card per grammar group in the plan, then the challenge card: each card's text sums up the rules briefly, and its drill mixes them.
- Challenge: the translate sentences are longer (6 words or more) and combine two grammar points; the writing tasks ask for 70 to 110 words; the spot-the-mistake sentences mix errors from different chapters.
- The last grammar card and some exercises step into the next level, gently.`;

// Compact description of the file, in case the example chapter isn't attached
const FORMAT = `FILE FORMAT (follow chapters/ch01.js exactly; this is a summary)
Workbook.chapter({
  id:'chNN', n:NN, level:'A1' (or A2, B1, B2, C1), review:true only for the last chapter of a level (10, 20, 30, 40, 50), title:'French title',
  titles:{en,hu}, blurb:{en,hu}, names:['Names that keep their capital letter in Build'],
  pages:[[paragraphs of page 1],[paragraphs of page 2]],
  dict:{'word':['English','Hungarian']},
  vocab:[{name:{en,hu}, words:[{fr:'la gare', en:'the station', hu:'pályaudvar', forms:[], ok:[], note:{en,hu}, quiet:true}]}],
  grammar:[{title:{en,hu}, targets:['forms in the story'], text:{en,hu}, table:[[header cells],[row cells]], examples:[{fr,en,hu}], drill:[{en,hu,fr:'Je ___ fatigué.', a:'suis', ok:[], tip:{en,hu}}]}],
  dialogues:[{title:{en,hu}, lines:[{who:'Emma', fr, en, hu}]}],
  sort:[{title:{en,hu}, buckets:['le','la'] or [{en,hu}], items:[['word', box number]]}],
  spot:[{fr:'Je suis vingt ans.', bad:'suis', fix:"J'ai vingt ans.", en, hu, why:{en,hu}}],
  truefalse:[{fr, ok:true or false, en, hu, why:{en,hu}}],
  pairs:[{en,hu, fr:'___ le bus', a:'attendre', tip:{en,hu}}], gaps:[{en,hu,fr,a,ok,tip}],
  build:[{en,hu,fr}], translate:[{en,hu,fr,ok,tip}], fromStory:[{en,hu,fr}],
  write:[{task:{en,hu}, words:[six words from vocab, exactly as written there], model:'French example'}],
  // A2 and up:
  listening:[{kind:{en,hu}, setting:{en,hu}, lines:[{who:'Annonce', fr, en, hu}], questions:[{q:'Quand … ?', en, hu, options:['…','…','…'], a:0}]}],
  dictation:[{fr, en, hu}]
});`;

// The quality-assurance workflow. Every chapter goes through all of it.
const QA = n => `QUALITY ASSURANCE (do all of it, in this order, and fix everything before handing over)
1. Plan first: write down the grammar points, the checklist items above, the story outline (beginning, mystery, turning point, ending) and the 40 words. Check the words are new and the grammar is right for the level.
2. Write the chapter.
3. Content check: node tools/check.js chapters/ch${n}.js until it says OK.
4. Browser test: python3 tools/browser_test.py ch${n} until it says OK. It plays every tab with the right answers, checks both languages, the printed A4 pages, a phone screen, speaking, and the roadmap.
5. Level check: node tools/coverage.js still says every item is covered.
6. Read it as a teacher, slowly, sentence by sentence:
   - Is every French sentence correct and natural? Check agreement, articles, accents, elision (l', j', qu'), and spaces before ? ! : ; in the story.
   - Is every word and structure at the level, or explained in a [French|English|Hungarian] phrase?
   - Do the English and the Hungarian sound natural, and does each mean exactly what the French says?
   - Does every gap, sort item and spot-the-mistake have only one right answer, or are the other right answers in "ok"?
   - Is the story fun to read, with a clear ending?
7. Look at the screenshots in tools/out/ (story, games, grammar in Hungarian, phone).
8. Report what you checked and anything you are unsure about.`;

// Where a level's plan and checklist are, when not in roadmap.js and syllabus.js
const PLAN = { B1: 'shared/plan_b1.js', B2: 'shared/plan_b2.js', C1: 'shared/plan_c1.js' };

const list = a => a.map(x => '- ' + x).join('\n');

/** n: chapter number; w: {idea, words, wishes, review}; built: {id: chapter data} found in the folder */
function chapter(n, w, built) {
  const c = R().find(x => x.n === n), before = R().filter(x => x.n < n && (x.level === c.level || x.n < n)), pad = String(n).padStart(2, '0');
  const learned = before.flatMap(b => built[b.id] ? built[b.id].vocab.flatMap(g => g.words.map(v => v.fr)) : []);
  const missing = before.filter(b => !built[b.id]).map(b => b.n);
  const lv = LV(c.level), items = Object.values(SYL()).flat().filter(x => (c.covers || []).includes(x.id));
  return `Build chapter ${n} of my French workbook "Mon voyage en français": offline HTML pages for levels A1 to C1, 10 chapters per level.

WHO IT IS FOR
- I learn French from English; my fiancée learns from Hungarian. Everything the learner reads is in English and Hungarian ({en, hu}); the French is the same for both.
- We study by translating from English or Hungarian into French.

WHAT I'M ATTACHING
- The project folder as a zip. Read README.md, shared/levels.js, ${PLAN[c.level] || 'shared/roadmap.js and shared/syllabus.js'}, chapters/ch01.js (the reference for the format and the quality)${c.level === 'A1' ? '' : ', chapters/ch11.js (the reference for the Listening tab)'}${/^(B2|C1)$/.test(c.level) ? ', chapters/ch46.js (the reference for the fields phrases, choose, connect and talk, which every B2 and C1 chapter needs)' : ''}, tools/check.js and tools/browser_test.py first. If the zip is missing, ask me for it before you start.

THIS CHAPTER
- Files to make: chapters/ch${pad}.js (the content) and chapters/ch${pad}.html (run node tools/pages.js to write it).
- Chapter ${n}, level ${c.level}${c.review ? ', challenge and review' : ''}: "${c.title}" (${c.titles.en}; ${c.titles.hu})
- Story language: ${lv.story}${lv.exam ? `
- Listening: like the listening paper of the ${lv.exam}, ${lv.words[0]} to ${lv.words[1]} words per document` : ''}
- Theme and word field: ${c.theme.en}
- Grammar to teach, one rule card each:
${list(c.grammar.map(g => g.en))}
- Level checklist items this chapter must cover (${PLAN[c.level] || 'shared/syllabus.js'}):
${list(items.map(x => `${x.id}: ${x.en}`))}
- Story idea: ${w.idea && w.idea.trim() || c.idea.en}
- Ideas for the sort games: ${c.sort}${w.words && w.words.trim() ? `\n- Words I want among the 40: ${w.words.trim()}` : ''}${w.wishes && w.wishes.trim() ? `\n- My extra wishes: ${w.wishes.trim()}` : ''}

WHAT CAME BEFORE
- Grammar already taught (use it freely, don't teach it again):
${before.length ? list(before.map(b => `Chapter ${b.n}: ${b.grammar.map(g => g.en).join('; ')}`)) : '- Nothing yet: this is the first chapter.'}
- Earlier stories (don't repeat their plots): ${before.map(b => b.title).join('; ') || 'none'}${w.review !== false && learned.length ? `
- Words already learned. Reuse them in the story and exercises for review, but don't make them new words:
${learned.join(', ')}` : ''}${missing.length ? `
- Chapters ${missing.join(', ')} are not built yet; assume their grammar is known anyway.` : ''}

${RULES}
${c.review ? '\n' + REVIEW + '\n' : ''}
${FORMAT}

${QA(pad)}

Don't change anything in shared/ or tools/ unless it's impossible otherwise; if you do, tell me what and why, and run the browser test on every chapter afterwards. Give me the two new files to put into the chapters folder.`;
}

return { chapter, RULES, REVIEW, FORMAT, QA };
})();
