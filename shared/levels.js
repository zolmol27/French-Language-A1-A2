/* ==========================================================================
   The five levels of the course: one place for everything that differs by level.
   Used by the roadmap page, the prompt generator and tools/check.js.

     id, chapters   the level and its first and last chapter
     name           for the roadmap
     exam           the exam its listening tab prepares for (none at A1)
     words          [min, max] words of one listening document
     story          the language level of the story, for the prompt

   The chapters are planned in roadmap.js (A1, A2) and plan_b1.js, plan_b2.js,
   plan_c1.js; the last chapter of each level is a challenge-and-review chapter.
   ========================================================================== */
window.LEVELS = [
{id:'A1',chapters:[1,10],name:{en:'Beginner',hu:'Kezdő'},
 story:'present tense, plus what earlier chapters taught (the near future from chapter 8, first past forms from chapter 9)'},
{id:'A2',chapters:[11,20],name:{en:'Elementary',hu:'Alapfok'},exam:'DELF A2',words:[35,170],
 story:'every tense taught up to this chapter'},
{id:'B1',chapters:[21,30],name:{en:'Intermediate',hu:'Középhaladó'},exam:'DELF B1',words:[60,260],
 story:'all A2 grammar freely, longer sentences, feelings and opinions, everyday idioms'},
{id:'B2',chapters:[31,40],name:{en:'Upper intermediate',hu:'Középfok'},exam:'DELF B2',words:[90,340],
 story:'all B1 grammar freely, abstract topics, arguments and nuance, natural spoken and written French'},
{id:'C1',chapters:[41,50],name:{en:'Advanced',hu:'Felsőfok'},exam:'DALF C1',words:[120,420],
 story:'rich, precise French in several registers, implicit meaning, irony and literary touches'}
];
