# What changed

The newest version is first. The version you are using is shown at the bottom of the roadmap page. Your saved progress stays when a new version arrives.

When you make a new version: add a section here, and change `VERSION` in `shared/core.js` and the version at the top of `README.md`.

## Version 5.0 (23 December 2026)

**New: B1 is complete**
- Ten chapters, 21 to 30, with 400 new words, the whole B1 grammar and DELF B1 style listening. The chapters are separate stories, but one person walks through all of them. Chapter 30 tells you who she is.
- Long stories with many short lines are printed a little smaller, so each page still fits one sheet.

**New: speaking was rebuilt**
- The page says that speaking needs the internet, and tells you when you are offline.
- **Microphone test** on the roadmap page: four checks that find out why speaking doesn't work on this device, and what to do.
- Messages fit your device: an iPad gets iPad instructions, a Mac gets Mac instructions.

**Fixed**
- Speaking could stop working after the page had read something aloud, on Apple devices. A fresh recogniser is now used after every sound.
- Version 4.3 switched on a way of listening that may never give any words on an iPad or iPhone, and repeats words on Android. The page now starts with the other way, switches by itself if no words arrive, and remembers what works on your device.
- A recogniser that gives no words for a while is replaced without ending your answer.

**For developers**
- The speech code is split into small modules: `platform.js`, `net.js`, `transcript.js`, `mic.js`, `recorder.js`, `speaking.js`, `speech_text.js`, `speech_check.js`.
- `tools/speech_test.py` replaces `mic_test.py`: 84 cases on eight simulated devices. `tools/speech_unit_test.js` is new.
- In the problem log, `mic-answer` replaces `mic-no-answer`, `speech-check` is new, and `mic-start-failed` is gone.

## Version 4.3 (22 December 2026)

**Changed: time to think when speaking**
- After you press Speak, the page keeps listening until you press the button again. It no longer ends your answer because you are quiet. Before, it stopped 1.8 seconds after the last word, or after 15 seconds.
- When the browser itself stops listening during a silence, the page starts it again and keeps the words so far.
- When you have said the right sentence, it is accepted at once, without another press.
- Recording yourself allows two minutes instead of 15 seconds.
- The advice to check the microphone now only appears after a silent recording, not when you simply said nothing.

## Version 4.2 (22 December 2026)

**Fixed**
- "Something went wrong on this page" no longer appears for errors from outside the site, such as a browser extension. They are still noted once per page in the problem log, as `outside-error`.
- Stopping an answer before any words were recognised is no longer reported as an interruption in Safari.
- After a problem, the next press on Speak starts with a fresh recogniser.

**New**
- The page notices when the microphone is on but silent, and says what to check on the device.
- The problem log shows how far the sound got.

## Version 4.1.1 (22 December 2026)

- Changed how recognised words are read, as a precaution for Safari. This was first described here as the cause of the Safari problem; the problem log later showed that it wasn't.
- The "Something went wrong" message also shows the exact error.

## Version 4.1 (22 December 2026)

**New: a fallback when speech recognition stops working**
- **Record myself instead** appears under a sentence when recognition fails. You record the sentence, compare it with the French voice and decide yourself whether it was right.
- A checkbox at the top of the Translate tab uses recording every time.
- Speaking practice now also works in browsers without speech recognition.

**Fixed**
- When recognition drops out right after you press Speak, the page tries again once by itself.
- After two answers in a row with nothing heard, a fresh recogniser is used.

## Version 4.0 (22 December 2026)

**Fixed: the microphone worked once, then asked again and stopped working**
- One speech recogniser is now kept for all answers. Before, every press made a new one, which can make a browser ask for permission again.
- Closing or refusing the question no longer removes the Speak buttons until the page is reloaded. Press Speak again and it tries again.
- The 15 seconds for speaking now start when the microphone is on, not while the browser is still asking.
- If the browser refuses at once after it had worked, the page tries again by itself.
- The messages now say whether the microphone was refused once or is blocked in the settings.

**New**
- The roadmap goes up to C1: lines B1, B2 and C1 with 30 planned chapters (21 to 50), each with a title, theme, grammar, story idea and checklist. The chapters themselves are not built yet.
- The Grammar view links every B1, B2 and C1 point to its planned chapter.
- The prompt generator works for every level (DELF B1, DELF B2 and DALF C1 listening).
- A problem log at the bottom of the roadmap: read, download, copy or clear it.
- `node tools/serve.js` runs the site on a computer and writes the log to `logs/`, which never goes to git.

**Inside**
- Shared code split into small modules: `core.js`, `log.js`, `voice.js`, `mic.js`, `levels.js`, and one plan file per new level.
- New `tools/mic_test.py`; `tools/coverage.js` also checks the plan; `tools/browser_test.py all` tests four chapters at a time.
- The website is published from the `main` branch.

## Version 3 (21 December 2026)

- Level A2 is complete: chapters 11 to 20.
- A Listening tab in A2 chapters: exam-style recordings with questions, and a dictation.
- Two new views on the roadmap: Grammar A1–C1, and Vocabulary with search and a word counter.

## Version 2 (21 December 2026)

- The first version on GitHub: the roadmap for A1 and A2, and chapters 1 to 10 in English and Hungarian.
- Story, Grammar, Words, Games, Gaps, Build, Translate, Crossword and Write tabs.
- The prompt generator and the quality checks.

Version 1 was never uploaded here, so its changes are not listed.
