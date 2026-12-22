# Mon voyage en français: French A1–A2

A roadmap of 20 French chapters, from A1 to A2. Each chapter has a two-page story where every word shows its English or Hungarian meaning, plus grammar, games and exercises. Everything works offline. There is no account and no server.

## Start

Open `index.html`. The roadmap shows two métro lines:

- **A1, beginner:** chapters 1 to 10
- **A2, elementary:** chapters 11 to 20

All 20 chapters are built.

Chapters 10 and 20 are **challenge and review** chapters. They bring back characters, words and grammar from the whole level, with longer sentences, longer writing tasks and a first look at the next level.

A station with a solid ring is a ready chapter. Its ring turns green as you work through it. A dashed station is planned but not built yet. Under each line, **What you can do after A1/A2** ticks off each can-do goal once every chapter that teaches it is 80% done.

Under the title, three buttons switch the view:

- **Roadmap:** the two métro lines.
- **Grammar A1–C1:** what each level adds, from beginner to advanced. A1 and A2 point to the chapter that teaches each point; B1, B2 and C1 show what comes next.
- **Vocabulary:** every word of every chapter, grouped by chapter, with a counter of words to learn and words you got right in a test, and a search box (accents optional). Tap a French word to hear it.

Use the **English / Magyar** switch at the top. Each language keeps its own progress, so two people can share one device.

## Folder

```
index.html            the roadmap: plan, progress, prompts
chapters/
  ch01.html           the chapter page (the same small file for every chapter)
  ch01.js             the chapter's content: story, words, grammar, exercises
shared/
  syllabus.js         the A1 and A2 checklist: grammar, word topics, can-do goals
  roadmap.js          the plan of all 20 chapters, and which syllabus items each covers
  grammar_levels.js   grammar by level, A1 to C1, for the Grammar view
  workbook.js         the engine that draws a chapter page and runs the exercises
  workbook.css        the look of all pages
  roadmap.css         the look of the roadmap
  menu.js             the roadmap page: finds the chapters, shows progress
  prompts.js          writes the prompt that builds a chapter, with its QA steps
  fonts.css           the fonts, built in so nothing is downloaded
tools/
  check.js            content checks for one chapter or all of them
  browser_test.py     plays every chapter in a real browser
  coverage.js         checks that the roadmap covers the whole syllabus
```

## Listening on an iPad or computer

The recordings are read by the device's own French voice, so they work offline. With two French voices installed, each speaker in a conversation gets a different voice; with one, the second speaker sounds higher. The **Slower speech** box slows everything down. To add voices on an iPad: Settings, Accessibility, Spoken Content, Voices, French. On a device with no French voice, the transcripts are shown instead.

## Using it on an iPad

An iPad can't run web pages straight from the Files app. Put the whole folder on a free static host, for example by dragging it onto Netlify Drop or by using GitHub Pages. Then open the address in Safari and tap **Share**, then **Add to Home Screen**. Opening it from the Home Screen also stops Safari from clearing your progress after a few weeks.

To speak your answers on an iPad, turn on **Dictation** in Settings, General, Keyboard. To hear the story read aloud, install a French voice in Settings, Accessibility, Spoken Content, Voices.

## Progress

Progress is saved in the browser on that device, separately for English and Magyar. The roadmap reads a short summary that each chapter page writes. Your progress stays when you add new chapters.

Progress does not move between devices or browsers. Clearing the browser's data deletes it.

## Adding the next chapter

1. On the roadmap, open the chapter's station and press **Make the prompt to build it**. You can add a story idea, words you want, or other wishes.
2. Start a new Claude chat. Paste the prompt and attach this whole folder as a zip.
3. You get back `chNN.js` and `chNN.html`. Put them in `chapters/`. The roadmap finds them by itself, and the previous chapter shows a **Next chapter** button.

The prompt asks Claude to run the three QA tools below and report the results before handing the chapter over.

To change what every future chapter contains, edit `RULES` in `shared/prompts.js`. To change a chapter's plan, edit `shared/roadmap.js`. To change the level checklist, edit `shared/syllabus.js` and run `node tools/coverage.js`.

## Quality checks

Run these from the folder. They need Node, and the browser test needs Python with Playwright and Chrome.

| Command | What it checks |
|---|---|
| `node tools/check.js all` | Each chapter matches its plan; two story pages of 240 to 400 words; every word has a translation; 40 new words, all used in the story and not taught before; at least 10 earlier words come back (60 in a review chapter); every grammar point appears in the story; exercise counts and formats; no sentence used twice; gender and polite marks in Hungarian; games and writing tasks are complete |
| `python3 tools/browser_test.py all` | No script errors; both languages; each printed story page fills one A4 sheet without spilling over; the answer checker and word matching rules; every tab played to full marks; iPad speech (a recogniser that never fires its end event); a phone screen with no overflow; the roadmap shows the chapter. Screenshots and PDFs go to `tools/out/` |
| `node tools/coverage.js` | Every grammar point, word topic and can-do goal of A1 and A2 is covered by at least one chapter |

## The tabs in each chapter

| Tab | What you do |
|---|---|
| Story | Read two A4 pages; hover or tap a word for its meaning; listen; print |
| Grammar | A rule card for each grammar point: rule, table, examples, five gaps |
| Words | Study the 40 new words, then test yourself (with the article) |
| Games | Sort words into boxes, a memory game, put a dialogue in order, spot the mistake, true or false about the story |
| Gaps | Word partners with a word bank, then new everyday sentences |
| Build | Tap the words of a sentence into the right order |
| Translate | Translate sentences by typing or speaking |
| Listening (A2) | Exam practice like the DELF A2: 3 or 4 recordings (announcements, voicemails, radio, conversations), each heard twice, with multiple-choice questions in French; the transcript opens after you answer. Then a dictation |
| Crossword | French words, English or Hungarian clues |
| Write | Short writing tasks with six words to use, which turn green as you use them, and an example answer |

Answer checking ignores capitals, punctuation and apostrophe style. Missing accents count as right, but you see the correct spelling. When an answer is wrong, the page marks which words are wrong without giving the answer away. In the Write tab, a word counts in any normal form: *tourner* counts as *tournez*, *se lever* counts as *je me lève*, and *d’abord* must appear as a whole phrase.

## Chapter file format

`chapters/ch01.js` is the reference. In short:

- `pages`: two arrays of paragraphs. Write `[French|English|Hungarian]` around a phrase that is translated as one unit. Every other word goes in `dict` as `"word":["English","Hungarian"]`. A paragraph that starts like `Lina, 20 h 15 : ` is shown as a chat message (chapter 8 uses this).
- `vocab`: 5 groups of 8 words, as `{fr, en, hu, forms, ok, note}`. `forms` lists the other forms that appear in the story, and `ok` lists other accepted answers. `quiet:true` keeps a very common word, such as être, from being underlined everywhere.
- `grammar`: rule cards as `{title, targets, text, table, examples, drill}`. `targets` are forms that must appear in the story. In a table, `*word*` shows the word in red.
- `dialogues`, `sort`, `spot` and `truefalse`: the games. The memory game uses the chapter's words by itself.
- `pairs`, `gaps`, `build`, `translate`, `fromStory` and `write`: the exercises. A gap is `___` with its answer in `a`. In `ok`, `[a/b]` means either and `(a)` means optional.
- `listening` and `dictation` (A2 chapters): documents with speaker lines and multiple-choice questions, and sentences to write from dictation.
- `review:true` marks a challenge and review chapter (10 and 20).
- Everything the learner reads is `{en, hu}`, or has an `en` and a `hu` field.
