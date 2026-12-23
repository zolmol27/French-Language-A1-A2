/* ==========================================================================
   Every word the site says about speaking and the microphone, in English and
   Hungarian: FR.speechText(key, language, values).

   A text can differ by device: "key@iPad" is used on an iPad, "key@Mac" on a
   Mac, "key@apple" on any Apple device, otherwise "key" (see platform.js).
   {name} is replaced by the value of that name; {browser} and {maker} are
   always known.
   ========================================================================== */
(function () {
'use strict';
const TEXT = {
  /* buttons */
  speak: ['Speak', 'Kimondom'],
  record: ['Record', 'Felvétel'],
  starting: ['Starting…', 'Indul…'],
  listening: ['Listening… take your time. Press when you are done', 'Hallgatlak… ráérsz. Nyomd meg, ha kész vagy'],
  closing: ['One moment…', 'Egy pillanat…'],
  recording: ['Recording… press again to stop', 'Felvétel… nyomd meg újra, ha kész'],
  instead: ['Record myself instead', 'Inkább felveszem a hangom'],
  mine: ['My recording', 'Az én felvételem'],
  right: ['I said it right', 'Jól mondtam'],
  test: ['Test my microphone', 'A mikrofonom ellenőrzése'],

  /* the note above the sentences */
  online: ['Speaking needs the internet: {maker}’s speech service, built into your browser, turns your voice into words. The other exercises don’t need it.', 'A kimondáshoz internet kell: a böngésződbe épített beszédfelismerő ({maker}) alakítja szöveggé, amit mondasz. A többi feladathoz nem kell internet.'],
  offline: ['You are offline. Speech recognition needs the internet, so Speak will not work until you are connected again. You can type, or record yourself and compare.', 'Nincs internetkapcsolat. A beszédfelismeréshez internet kell, ezért a Kimondom gomb csak akkor működik, ha újra van kapcsolat. Addig gépelhetsz, vagy felveheted és összehasonlíthatod a hangod.'],
  unsupported: ['{browser} has no speech recognition. Use Chrome, Edge or Safari to have your words checked, or record yourself here and compare.', 'Ebben a böngészőben ({browser}) nincs beszédfelismerés. Ha azt szeretnéd, hogy az oldal ellenőrizze, amit mondasz, használj Chrome-ot, Edge-et vagy Safarit, vagy vedd fel itt a hangod, és hasonlítsd össze.'],
  nothing: ['This browser can’t use the microphone here, so type your answers.', 'Ez a böngésző itt nem tudja használni a mikrofont, ezért gépeld be a válaszaidat.'],
  file: ['This page was opened as a file, so the browser may ask for the microphone every time. Open the web address instead and it can remember your answer.', 'Ezt az oldalt fájlként nyitottad meg, ezért a böngésző minden alkalommal kérheti a mikrofont. Nyisd meg inkább a webcímet, ott meg tudja jegyezni a válaszod.'],
  choice: ['Record myself and compare, without speech recognition (works offline)', 'Felveszem a hangom, és összehasonlítom, beszédfelismerés nélkül (internet nélkül is működik)'],

  /* while waiting for permission */
  allow: ['If the browser asks for the microphone, choose Allow.', 'Ha a böngésző a mikrofont kéri, válaszd az Engedélyezést.'],

  /* results */
  heard: ['I heard:', 'Ezt hallottam:'],
  understood: ['Right, I understood every word.', 'Helyes, minden szót értettem.'],
  retry: ['Say it again, or correct it by typing.', 'Mondd el újra, vagy javítsd ki gépeléssel.'],
  compare: ['Compare your recording with the French sentence.', 'Hasonlítsd össze a felvételedet a francia mondattal.'],
  unheard: ['No words arrived. If you were still thinking, press Speak again: there is no hurry.', 'Nem érkeztek szavak. Ha még gondolkodtál, nyomd meg újra a Kimondom gombot: nem kell sietni.'],
  unheard2: ['Again no words arrived. If you did speak, test your microphone: it takes a minute and shows what is wrong.', 'Megint nem érkeztek szavak. Ha beszéltél, ellenőrizd a mikrofonodat: egy perc, és megmutatja, mi a baj.'],

  /* problems: what happened and what to do */
  'err-offline': ['There is no internet connection, and speech recognition needs one. Connect and press Speak again, type, or record yourself.', 'Nincs internetkapcsolat, pedig a beszédfelismeréshez kell. Csatlakozz, és nyomd meg újra a Kimondom gombot, gépelj, vagy vedd fel a hangod.'],
  'err-service': ['{maker}’s speech service did not answer. Try again in a moment. If it keeps happening, a VPN, a content blocker or this browser may be blocking it.', 'A beszédfelismerő szolgáltatás ({maker}) nem válaszolt. Próbáld újra egy kicsit később. Ha gyakran előfordul, lehet, hogy egy VPN, egy tartalomblokkoló vagy maga a böngésző tiltja.'],
  'err-browser': ['{browser} may not use speech recognition on this device. Open this page in Safari, or record yourself.', 'Ezen az eszközön ez a böngésző ({browser}) nem használhatja a beszédfelismerést. Nyisd meg az oldalt Safariban, vagy vedd fel a hangod.'],
  'err-dictation': ['Speaking needs Dictation. Turn it on in Settings, General, Keyboard, then press Speak again.', 'A kimondáshoz diktálás kell. Kapcsold be itt: Beállítások, Általános, Billentyűzet, aztán nyomd meg újra a Kimondom gombot.'],
  'err-dictation@Mac': ['Speaking needs Dictation. Turn it on in System Settings, Keyboard, then press Speak again.', 'A kimondáshoz diktálás kell. Kapcsold be itt: Rendszerbeállítások, Billentyűzet, aztán nyomd meg újra a Kimondom gombot.'],
  'err-language': ['The speech service of this browser does not know French. Try Chrome, Edge or Safari, or record yourself.', 'Ennek a böngészőnek a beszédfelismerője nem tud franciául. Próbáld Chrome-ban, Edge-ben vagy Safariban, vagy vedd fel a hangod.'],
  'err-blocked': ['The microphone is blocked for this website. Click the icon to the left of the web address, allow the microphone and press Speak again. You can also type.', 'A mikrofon le van tiltva ezen a webhelyen. Kattints a webcím bal oldalán lévő ikonra, engedélyezd a mikrofont, és nyomd meg újra a Kimondom gombot. Gépelni is lehet.'],
  'err-blocked@apple': ['The microphone is blocked for this website. In Safari, open the page menu next to the web address, then Website Settings, and set Microphone to Allow. In another browser, allow it in the Settings app under that browser’s name. You can also type.', 'A mikrofon le van tiltva ezen a webhelyen. Safariban nyisd meg a webcím melletti oldalmenüt, majd a Webhelybeállításokat, és a Mikrofonnál válaszd az Engedélyezést. Más böngészőnél a Beállítások alkalmazásban, a böngésző neve alatt engedélyezd. Gépelni is lehet.'],
  'err-refused': ['The microphone was not allowed this time. Press the button again and choose Allow. You can also type.', 'A mikrofon most nem kapott engedélyt. Nyomd meg újra a gombot, és válaszd az Engedélyezést. Gépelni is lehet.'],
  'err-nomic': ['No microphone was found. Connect one, or check that no other app is using it, and try again.', 'Nem találok mikrofont. Csatlakoztass egyet, vagy nézd meg, nem használja-e egy másik alkalmazás, és próbáld újra.'],
  'err-interrupted': ['The browser stopped listening. Press Speak and try again.', 'A böngésző abbahagyta a hallgatást. Nyomd meg a Kimondom gombot, és próbáld újra.'],
  'err-failed': ['The microphone did not start. Close other apps or tabs that use it and try again, or type your answer.', 'A mikrofon nem indult el. Zárd be a többi alkalmazást vagy lapot, amely használja, és próbáld újra, vagy gépeld be a választ.'],
  'err-silent': ['The microphone is on, but no sound arrives. Disconnect Bluetooth headphones, close other apps that use the microphone, then close the browser completely and open it again.', 'A mikrofon be van kapcsolva, de nem érkezik hang. Válaszd le a Bluetooth-fejhallgatót, zárd be a mikrofont használó többi alkalmazást, aztán zárd be teljesen a böngészőt, és nyisd meg újra.'],
  'err-silent@Mac': ['The microphone is on, but no sound arrives. Open System Settings, Sound, Input, choose your microphone and see if the level moves when you speak. Then close the browser completely (Cmd+Q) and open it again.', 'A mikrofon be van kapcsolva, de nem érkezik hang. Nyisd meg: Rendszerbeállítások, Hang, Bemenet, válaszd ki a mikrofonodat, és nézd meg, mozog-e a jelszint, amikor beszélsz. Aztán zárd be teljesen a böngészőt (Cmd+Q), és nyisd meg újra.'],

  /* the microphone test on the roadmap page (speech_check.js) */
  title: ['Microphone test', 'Mikrofonteszt'],
  intro: ['Four quick checks that show whether speaking works on this device, and if not, why.', 'Négy gyors ellenőrzés, amely megmutatja, működik-e a kimondás ezen az eszközön, és ha nem, miért nem.'],
  s1: ['Your browser', 'A böngésződ'],
  s2: ['Internet', 'Internet'],
  s3: ['Your microphone', 'A mikrofonod'],
  s4: ['Speech recognition', 'Beszédfelismerés'],
  'browser-ok': ['{browser} on {device} can recognise speech, with {maker}’s service.', 'A böngésződ ({browser}, {device}) tud beszédet felismerni, ezzel a szolgáltatással: {maker}.'],
  'net-online': ['You are connected.', 'Van kapcsolat.'],
  'net-unknown': ['I can’t tell from here. Speech recognition needs a connection.', 'Innen nem látom. A beszédfelismeréshez kapcsolat kell.'],
  'net-offline': ['You are offline. Connect to the internet first.', 'Nincs kapcsolat. Előbb csatlakozz az internethez.'],
  'net-asking': ['Checking…', 'Ellenőrzöm…'],
  'mic-do': ['Press the button and say aloud:', 'Nyomd meg a gombot, és mondd hangosan:'],
  'mic-go': ['Test the microphone', 'A mikrofon tesztelése'],
  'mic-now': ['Speak now. The bar should move.', 'Most beszélj. A sávnak mozognia kell.'],
  'mic-ok': ['Your microphone works.', 'A mikrofonod működik.'],
  'mic-quiet': ['The microphone works, but the sound is very quiet. Come closer or speak louder.', 'A mikrofon működik, de a hang nagyon halk. Menj közelebb, vagy beszélj hangosabban.'],
  'mic-unknown': ['A recording was made. Listen to it: can you hear yourself?', 'Elkészült a felvétel. Hallgasd meg: hallod magad?'],
  'rec-go': ['Test speech recognition', 'A beszédfelismerés tesztelése'],
  'rec-now': ['Listening. Say it aloud, then wait for the words.', 'Hallgatlak. Mondd ki hangosan, aztán várj a szavakra.'],
  'rec-again': ['No words yet. Trying another way: please say it once more.', 'Még nincsenek szavak. Megpróbálom másképp: mondd el még egyszer, kérlek.'],
  'rec-ok': ['Speech recognition works.', 'A beszédfelismerés működik.'],
  'rec-none': ['No words arrived.', 'Nem érkeztek szavak.'],
  'end-ok': ['Everything works. Press Speak in any chapter, and take your time.', 'Minden működik. Nyomd meg a Kimondom gombot bármelyik fejezetben, és ne siess.'],
  'end-service': ['Your microphone works, but the speech service gives no words on this browser. Try another browser on this device. In the chapters, tick “Record myself and compare”; it always works.', 'A mikrofonod működik, de a beszédfelismerő ebben a böngészőben nem ad szavakat. Próbálj másik böngészőt ezen az eszközön. A fejezetekben jelöld be a „Felveszem a hangom, és összehasonlítom” négyzetet; az mindig működik.'],
  'end-service@iPad': ['Your microphone works, but Apple’s speech service gives no words. In the Settings app, open General, Keyboard, and check that Dictation is on. Then close the browser completely and open it again. Until it works, tick “Record myself and compare” in the chapters, or use the microphone key of the French keyboard.', 'A mikrofonod működik, de az Apple beszédfelismerője nem ad szavakat. A Beállítások alkalmazásban nyisd meg: Általános, Billentyűzet, és nézd meg, be van-e kapcsolva a diktálás. Aztán zárd be teljesen a böngészőt, és nyisd meg újra. Amíg nem működik, jelöld be a fejezetekben a „Felveszem a hangom, és összehasonlítom” négyzetet, vagy használd a francia billentyűzet mikrofongombját.'],
  'end-service@Mac': ['Your microphone works, but the speech service gives no words. In System Settings, open Keyboard and check that Dictation is on. Then close the browser completely (Cmd+Q) and open it again, or try Chrome. Until it works, tick “Record myself and compare” in the chapters.', 'A mikrofonod működik, de a beszédfelismerő nem ad szavakat. A Rendszerbeállításokban nyisd meg a Billentyűzetet, és nézd meg, be van-e kapcsolva a diktálás. Aztán zárd be teljesen a böngészőt (Cmd+Q), és nyisd meg újra, vagy próbáld Chrome-mal. Amíg nem működik, jelöld be a fejezetekben a „Felveszem a hangom, és összehasonlítom” négyzetet.'],
  private: ['The test stays on this device, except that your browser’s speech service hears the sentence in step 4.', 'A teszt ezen az eszközön marad, csak a böngésző beszédfelismerője hallja a mondatot a 4. lépésben.']
};
TEXT['end-service@iPhone'] = TEXT['end-service@iPad'];

FR.speechText = function (key, language, values) {
  const p = FR.platform, pair = TEXT[key + '@' + p.device] || p.apple && TEXT[key + '@apple'] || TEXT[key];
  if (!pair) throw new Error('No speech text: ' + key);
  const v = Object.assign({ browser: p.browser === 'other' ? (language === 'hu' ? 'ez a böngésző' : 'This browser') : p.browser, device: p.device, maker: p.maker || (language === 'hu' ? 'a böngészőé' : 'your browser') }, values);
  const text = pair[language === 'hu' ? 1 : 0].replace(/\{(\w+)\}/g, (all, name) => name in v ? v[name] : all);
  return text[0].toUpperCase() + text.slice(1);
};
FR.speechText.keys = Object.keys(TEXT);   // for the tests
})();
