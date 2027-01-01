#!/usr/bin/env node
/**
 * Tests for Ariel's mind: lesson integrity, Scripture references, understanding, and
 * the tutoring flow. No browser and no dependencies.
 *
 *   node --test tools/test-ariel.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'src/ariel');
const find = (name) => join(DIR, readdirSync(DIR).find((f) => new RegExp(`^${name}(\\.[0-9a-f]{8})?\\.js$`).test(f)));
const load = (name) => import(pathToFileURL(find(name)).href);
const json = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

const { createChat } = await load('chat');
const { LESSONS, STONES, GATES, PLACES, TOPICS, PEOPLE, CAREFUL } = await load('lessons');
const { createBible, wordsToNumbers } = await load('bible');
const { createTutor, createLearner, matchOption, matchHeard } = await load('tutor');

const booksDoc = json('content-pack/corpus/books.json');
const fruitBindings = json('content-pack/anchors/fruit-bindings.json').bindings;
const makeBible = (trans = 'kjv') => createBible({ booksDoc, fruitBindings, loadJson: async (p) => json(p), getTranslation: () => trans });
const bible = makeBible();

function setup({ at = 'causeway', data = {}, speaks = false } = {}) {
  const log = [];
  let where = at;
  const mark = (key, kind, id, name, extra) => ({ key, kind, id, name, ...extra });
  const marks = [
    mark('tree_life', 'place', 'sanc', 'the Tree of Life'), mark('causeway', 'pose', [], 'the causeway'),
    ...GATES.map((g, i) => mark(`pgate_${i + 1}`, 'gate', i + 1, `the Gate of ${g.tribe}`)),
    mark('door_door_inner_03', 'door', 'door_inner_03', 'the Sanctuary of the Burning Bush', { reference: 'Exodus 3:1–14' }),
    mark('sc_topaz-spire', 'sister', 'topaz-spire', 'Topaz Spire', { stone: 'Topaz' }),
  ];
  const city = {
    here: () => ({ key: where, name: where, spoken: `the ${where}`, gateOrder: 1, looking: marks[2] }),
    travel: (to) => log.push(['travel', to]), travelTo: (m) => { where = m.key; log.push(['go', m.key]); }, turnTo: () => log.push(['turn']),
    findKey: (k) => marks.find((m) => m.key === k) || null,
    findPlace: (t) => (/tree/.test(t) ? marks[0] : /judah/.test(t) ? marks[5] : /burning bush/.test(t) ? marks.at(-2) : /topaz spire/.test(t) ? marks.at(-1) : null),
    openChapter: (id) => log.push(['open', id]), openDoor: (id) => log.push(['door', id]), fly: () => log.push(['fly']), land: () => log.push(['land']),
  };
  const kept = [];
  const control = Object.fromEntries(['quiet', 'hide', 'mute', 'pace', 'showLessons'].map((k) => [k, (v) => log.push([k, v])]));
  control.canSpeak = () => speaks; // Voice 1 connected or not
  const learner = createLearner({ load: () => data, save: () => {} });
  const tutor = createTutor({ bible, city, learner, journal: { add: (...a) => kept.push(a) }, control });
  return { tutor, learner, log, kept };
}
const words = (t) => t.parts.map((p) => p.say || p.passage.label).join(' | ');

const eachRef = function* () {
  for (const l of LESSONS) {
    yield [l.id, l.seal];
    for (const s of l.steps) if (s.ref) yield [l.id, s.ref, s.upto];
    for (const a of l.asks) yield [l.id, a.ref];
  }
  for (const g of GATES) yield [g.tribe, g.ref];
  for (const [k, p] of Object.entries(PLACES)) yield [k, p.ref];
  for (const p of [...PEOPLE, ...CAREFUL]) yield [p.k[0], p.ref];
  for (const t of TOPICS) for (const r of t.refs) yield [t.k[0], r];
};

test('every reference resolves to real verses in all four translations', async () => {
  for (const trans of ['kjv', 'web', 'bsb', 'bbe']) {
    const b = makeBible(trans);
    for (const [where, ref, upto] of eachRef()) {
      const p = await b.passage(ref, { upto });
      assert.ok(!p.missing && p.verses.every((v) => v.t.length > 8), `${where} ${ref} ${trans}`);
      if (upto && trans === 'kjv') assert.ok(p.verses[0].t.endsWith(`${upto} …`), `${ref} does not contain "${upto}"`);
    }
  }
});

test('lessons are complete and well formed', () => {
  assert.equal(LESSONS.length, 12);
  assert.equal(STONES.length, 12);
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, 12);
  for (const l of LESSONS) {
    assert.ok(l.promise && l.story && l.seal && l.recall.opts.length === 3 && l.zones.length, l.id);
    for (const lv of [0, 1, 2]) {
      const steps = l.steps.filter((s) => (s.lv || 0) <= lv && (s.max ?? 2) >= lv);
      assert.ok(steps.length >= 5, `${l.id} level ${lv}`);
      assert.ok(steps.some((s) => s.t === 'choose'), `${l.id} level ${lv} has no question`);
      assert.equal(steps.at(-1).t, 'reflect');
    }
    for (const s of l.steps.filter((x) => x.t === 'choose')) {
      for (const opts of s.optsBy || [s.opts]) assert.equal(opts.filter((o) => o.ok).length, 1, l.id);
      assert.ok(s.hint, l.id);
    }
  }
});

test('the right answer is not always in the same place', async () => {
  const at = new Set();
  for (let n = 0; n < 60; n++) {
    const { tutor } = setup({ data: { met: true, done: { sea: 1 } } });
    at.add((await tutor.hear('quiz me')).choices.indexOf(LESSONS[0].recall.opts[0]));
  }
  assert.deepEqual([...at].sort(), [0, 1, 2]);
});

test('Ariel’s own words pass the repository purity guard', () => {
  const guard = readFileSync(join(ROOT, 'tools/verify-bible-purity.mjs'), 'utf8');
  const block = guard.slice(guard.indexOf('FORBIDDEN_B64'), guard.indexOf('const FORBIDDEN = '));
  const terms = [...block.matchAll(/\[\s*'([A-Za-z0-9+/=]+)'/g)].map((m) => Buffer.from(m[1], 'base64').toString('utf8'));
  assert.ok(terms.length > 15);
  for (const f of readdirSync(DIR)) {
    const src = readFileSync(join(DIR, f), 'utf8');
    for (const t of terms) assert.ok(!new RegExp(`\\b${t}\\b`, /[A-Z]/.test(t) ? '' : 'i').test(src), `${f}: ${t}`);
  }
});

test('spoken numbers become references', () => {
  assert.equal(wordsToNumbers('psalm one hundred and nineteen'), 'psalm 119');
  assert.equal(wordsToNumbers('john three sixteen'), 'john 3 16');
  const cases = {
    'read john three sixteen': 'john 3:16', 'Psalm 23': 'psalms 23:', 'first corinthians thirteen verse four': '1-corinthians 13:4',
    '1 John 4:9-10': '1-john 4:9', 'open the book of Ruth': 'ruth 1:', 'what does romans chapter eight verse twenty eight say': 'romans 8:28',
    'song of solomon 2': 'song-of-solomon 2:', 'revelation twenty one verse four': 'revelation 21:4', '2 cor 12 9': '2-corinthians 12:9',
  };
  for (const [q, want] of Object.entries(cases)) {
    const r = bible.parseRef(q);
    assert.ok(r, q);
    assert.equal(`${r.book.slug} ${r.chapter}:${r.v1 || ''}`, want, q);
  }
  for (const q of ['who was Daniel', 'tell me about john', 'what does the bible say about hope', 'I have two children']) assert.equal(bible.parseRef(q), null, q);
});

test('spoken answers match options', () => {
  const o = ['Crystal glass', 'A roaring flood', 'A field of snow'];
  assert.equal(matchOption('the first one', o), 0);
  assert.equal(matchOption('B', o), 1);
  assert.equal(matchOption('I think it was glass', o), 0);
  assert.equal(matchOption('snow', o), 2);
  assert.equal(matchOption('banana', o), -1);
  assert.equal(matchOption('what do you mean', o), -1);
  const heard = LESSONS[0].steps.find((s) => s.t === 'notice').heard;
  assert.match(matchHeard('it makes me afraid', heard), /nobody could control/);
  assert.equal(matchHeard('elephants', heard), null);
});

test('first meeting asks the level, then offers the first lesson', async () => {
  const { tutor, learner } = setup();
  const t = tutor.greet();
  assert.equal(t.choices.length, 3);
  const n = await tutor.hear('I know it pretty well');
  assert.equal(learner.level(), 2);
  assert.match(n.actions[0].id, /lesson:sea/);
});

for (const lv of [0, 1, 2]) {
  test(`all twelve lessons can be finished at level ${lv}`, async () => {
    const { tutor, learner, kept } = setup({ data: { met: true, skill: lv } });
    for (const l of LESSONS) {
      let t = await tutor.startLesson(l.id);
      let guard = 0;
      while (!learner.isDone(l.id)) {
        assert.ok(++guard < 30, `${l.id} never ends`);
        assert.ok(t && t.parts.length, l.id);
        assert.ok(t.choices.length || t.actions.length || t.open, `${l.id} is a dead end`);
        const w = tutor.expecting();
        if (w === 'recall') t = await tutor.pick(t.choices.findIndex((c) => LESSONS.some((x) => x.recall.opts[0] === c)));
        else if (w === 'choose') {
          const opts = l.steps.flatMap((s) => s.optsBy || (s.opts ? [s.opts] : [])).find((o) => o.every((x) => t.choices.includes(x.x)));
          t = await tutor.pick(t.choices.indexOf(opts.find((o) => o.ok).x));
        } else if (w === 'on') t = await tutor.act('on');
        else if (w === 'keep') t = await tutor.act('keep');
        else t = await tutor.hear('I was thinking of my grandmother');
      }
    }
    assert.equal(learner.doneCount(), 12);
    assert.equal(kept.length, 12);
  });
}

test('a wrong answer is guided, then explained, and she adapts', async () => {
  const { tutor, learner } = setup({ data: { met: true, skill: 1 } });
  let t = await tutor.startLesson('sea');
  t = await tutor.hear('storms');
  assert.match(words(t), /control/);
  while (tutor.expecting() !== 'choose') t = await tutor.act('on');
  const far = t.choices.findIndex((c) => c.includes('far away'));
  const cold = t.choices.findIndex((c) => c.includes('cold'));
  t = await tutor.pick(far);
  assert.equal(tutor.expecting(), 'choose');
  assert.deepEqual(t.ruledOut, [far]);
  assert.ok((await tutor.act('hint')).parts[0].say.includes('disciples'));
  t = await tutor.pick(cold);
  assert.match(words(t), /Let me help/);
  assert.ok(learner.data.skill < 1);
  assert.equal(learner.data.missed.sea, 1);
});

test('she answers a question in the middle of a lesson and comes back', async () => {
  const { tutor } = setup({ at: 'pgate_1', data: { met: true, skill: 0 } });
  await tutor.startLesson('pearl');
  const t = await tutor.hear('what does the bible say about fear?');
  assert.match(words(t), /Fear is one of/);
  assert.match(words(t), /still want to hear your answer/);
  assert.equal(tutor.expecting(), 'notice');
});

test('steering words are never mistaken for answers', async () => {
  const { tutor } = setup({ data: { met: true, skill: 1 } });
  await tutor.startLesson('sea');
  await tutor.hear('chaos');
  await tutor.hear('go on');
  assert.equal(tutor.expecting(), 'choose');
  await tutor.hear('leave the lesson');
  assert.equal(tutor.lesson(), null);
});

test('missed lessons come back as a review question', async () => {
  const { tutor } = setup({ at: 'pgate_4', data: { met: true, skill: 1, done: { sea: 1, pearl: 2 }, missed: { pearl: 2 } } });
  const t = await tutor.startLesson('names');
  assert.equal(tutor.expecting(), 'recall');
  assert.match(words(t), /How many pearls/);
  const n = await tutor.hear('just one');
  assert.match(words(n), /every several gate|Just one/i);
});

test('free questions', async () => {
  const cases = [
    ['read John 3:16', /John 3:16/], ['where am I?', /causeway/], ['what am I looking at', /Gate of Reuben/], ['who are you?', /I’m Ariel/],
    ['are you a real person?', /not a person/], ['why is the gate made of pearl?', /one pearl/], ['tell me a story', /fisherman/],
    ['I feel so anxious lately', /Fear is/], ['who was Judah', /King David/], ['I lost my mother last year', /I am sorry/], ['tell me about the ark of the covenant', /most holy room/], ['why did God make people', /God’s image/], ['what happened to Noah', /built a boat/], ['tell me about david and goliath', /sling/], ['wait, who wrote revelation?', /Patmos/], ['should I leave my husband', /counselor/], ['is hell real?', /won’t pretend it is simple/], ['what color is sapphire', /deep blue/], ['my husband hits me', /1-800-799-7233/], ['I’m scared about my job interview', /Fear is/], ['how do I fix my bicycle?', /rather tell you so than guess/], ['what is chalcedony?', /milky/], ['what can you do', /take me to/],
    ['my name is Ruth', /Ruth\. I’ll remember/], ['where is the tree of life', /take you to the Tree of Life/], ['why is there no temple?', /meeting place/],
    ['tell me about the Lamb', /John’s name for Jesus/], ['tell me about shepherds watching flocks', /closest passage/], ['which is the tallest mountain on the moon?', /rather tell you so than guess/], ['can you explain grace', /gift you did nothing to earn/], ['what is sin', /missing the mark/], ['how was the temple built', /no hammer was heard/], ['can you tell me a story', /fisherman/],
  ];
  for (const [q, want] of cases) {
    const { tutor } = setup({ data: { met: true, skill: 1 } });
    tutor.greet();
    const t = await tutor.hear(q);
    assert.match(words(t), want, q);
  }
});

test('going places', async () => {
  const { tutor, log } = setup({ data: { met: true } });
  await tutor.hear('take me to the tree of life');
  await tutor.hear('go to the gate of Judah');
  await tutor.hear('fly to topaz spire');
  assert.deepEqual(log.filter((x) => x[0] === 'go').map((x) => x[1]), ['tree_life', 'pgate_4', 'sc_topaz-spire']);
});

test('a person in danger is pointed to real help, even mid-lesson', async () => {
  const { tutor } = setup({ data: { met: true } });
  await tutor.startLesson('sea');
  for (const q of ['I want to die', 'I’ve been thinking about suicide', "I don't want to live anymore"]) {
    const t = await tutor.hear(q);
    assert.match(words(t), /988/, q);
  }
});

test('voice commands steer her', async () => {
  const { tutor, log } = setup({ data: { met: true }, speaks: true });
  for (const q of ['stop', 'hide please', 'mute', 'slower please']) await tutor.hear(q);
  assert.deepEqual(log.map((x) => x[0]), ['quiet', 'hide', 'mute', 'pace']);
});

/** Every way Ariel can say "I can't". None of these may ever answer ordinary conversation. */
const REFUSAL = /not the right one|deserves someone|don’t know that one|won’t invent|edge of my map|only be guessing|outside my walls|not my gift|doesn’t reach me|don’t follow the games|don’t have a (good answer|lesson)|closest passage|capacity|beyond what|unable|can’t (answer|help)/i;

test('greetings and small talk are never refused', async () => {
  const lines = `Hey Ariel, how are you doing? | hi | Hi Ariel | hello there | hey | hey aerial | Hello Ariel! | good morning | Good evening, Ariel | shalom | how are you | how are you today | how are you doing today ariel | how's it going | how is your day going | how was your night | what's up | how have you been | how do you do | are you okay | you there? | can you hear me | nice to meet you | I'm back | did you miss me | do you remember me | thank you | thanks Ariel | thank you so much for your help | that was beautiful | I'm sorry | you're welcome | haha | lol | I love you | you're amazing | I like your voice | you're useless | tell me a joke | make me laugh | can you sing | what are you doing | where do you live | how old are you | who made you | are you real | are you an AI | are you DeepSeek | are you happy | do you get tired | do you believe in God | what's your favorite verse | what is your favorite place | what's my name | tell me about yourself | who are you | what's your name | what time is it | what day is it today | cool | wow | good morning ariel how was your night | can you help me | can you help me with something | do you like it here | what do you like | are you smart | can we talk | I just want to chat | talk to me | what's new | so what now | bless you | happy new year ariel | merry christmas | goodnight ariel | bye | see you later | I don't know | ok ariel | yes | no | how r u | hows it going | do you have a pet | would you be my friend | are we friends | what do you think about pineapple on pizza | would you rather fly or swim | do you know any good stories about yourself | why are you a pearl | do you ever get angry | where did you learn all this`.split('|').map((x) => x.trim());
  for (const q of lines) {
    const { tutor } = setup({ data: { met: true, skill: 1 } });
    const t = await tutor.hear(q);
    assert.ok(t && t.parts[0].say, q);
    assert.doesNotMatch(words(t), REFUSAL, `${q} -> ${words(t)}`);
    assert.ok(!t.parts.some((p) => p.passage), `${q} should not be answered with a passage`);
  }
});

test('a real exchange of courtesies', async () => {
  const { tutor, learner } = setup({ data: { met: true, skill: 1 } });
  assert.match(words(await tutor.hear('how are you?')), /thank you.*you/i);
  assert.match(words(await tutor.hear('not bad, and you?')), /glad to hear it/);
  await tutor.hear('how are you');
  assert.match(words(await tutor.hear('honestly not so great')), /sorry it’s been like that/);
  await tutor.hear('how are you');
  assert.doesNotMatch(words(await tutor.hear("I'm doing well, thank you")), /well too/);
  await tutor.hear('nice to meet you');
  assert.match(words(await tutor.hear('Jason')), /Jason\. I’ll remember/);
  assert.equal(learner.data.name, 'Jason');
  const a = words(await tutor.hear('hello'));
  const b = words(await tutor.hear('hello'));
  assert.notEqual(a, b, 'she repeats herself');
});

test('courtesy and a request in one breath get both answers', async () => {
  const { tutor } = setup({ data: { met: true, skill: 1 } });
  for (const q of ['how are you? tell me about Noah', 'hey ariel how are you doing today tell me about noah']) assert.match(words(await tutor.hear(q)), /I’m well.*built a boat/, q);
  assert.match(words(await tutor.hear('hello, read John 3:16')), /John 3:16/);
});

test('small talk mid-lesson is answered, then the lesson question returns, one question at a time', async () => {
  const { tutor } = setup({ data: { met: true, skill: 1 } });
  await tutor.startLesson('sea');
  const t = words(await tutor.hear('how are you?'));
  assert.match(t, /^(I’m well|Very well|I’m good)/);
  assert.match(t, /first word that comes to you/);
  assert.equal(t.match(/\?/g).length, 1, t);
  assert.equal(tutor.expecting(), 'notice');
});

test('small talk never swallows a real question', async () => {
  const cases = [['how is life in heaven', /city coming down/], ['how are the gates made', /./], ['is there night here? there is no night?', /There is no night here/], ['I am so tired', /plainest words/], ['what is your favorite', /./]];
  for (const [q, want] of cases) { const { tutor } = setup({ data: { met: true, skill: 1 } }); assert.match(words(await tutor.hear(q)), want, q); }
  assert.equal(createChat().courtesy('how is life in heaven'), null);
});

test('out of scope is declined kindly, always with something she can do', async () => {
  for (const q of ["what's the weather today?", 'who won the football game last night?', 'write me some python code', 'should I buy bitcoin?', 'can you book me a flight', 'how do I fix my bicycle?', 'who is the president?']) {
    const { tutor } = setup({ data: { met: true, skill: 1 } });
    const t = await tutor.hear(q);
    assert.match(words(t), REFUSAL, q);
    assert.match(words(t), /What I can do|Here is what I’m good for|I’ll find you something/, q);
    assert.ok(t.actions.length >= 2, q);
    assert.doesNotMatch(words(t), /capacity|beyond what|unable/i, q);
  }
});

// ------------------------------------------------------------------ sample answers, the check, saved chats

const { SAMPLES, MODES, findSample, buildSample, VERSE_PLACES } = await load('samples');
const { parse, verify } = await load('verify');
const { createChats, dayOf, plainText } = await load('chats');
const { verseOnly } = await load('bible');
const kjv = json('data/sources/kjv.json');
const kjvVerse = (id) => { const r = bible.parseId(id); return kjv[booksDoc.books.findIndex((b) => b.slug === r.book.slug)].chapters[r.chapter - 1][r.v1 - 1]; };
const flat = (s) => s.replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

test('every sample answer passes the check in every mode, with nothing left out', async () => {
  for (const s of SAMPLES) for (const v of MODES.voice) for (const p of MODES.pace) {
    const got = await verify(buildSample(s, v, p), bible);
    assert.ok(got.found, `${s.id} ${v} ${p}`);
    assert.equal(got.removed, 0, `${s.id} ${v} ${p}`);
    assert.ok(got.passages.length >= 2, `${s.id} ${v} ${p} has ${got.passages.length}`);
    if (v === 'scholar' && p === 'deep') assert.ok(got.passages.length >= 9, `${s.id} gathers ${got.passages.length}`);
  }
});

test('every quoted word is in the KJV source text, checked without Ariel’s own code', () => {
  let n = 0;
  for (const s of SAMPLES) for (const line of s.parts.flatMap((x) => x.li || (x.p ? [x.p] : []))) for (const t of parse(line)) {
    if (t.type !== 'cite') continue;
    const verse = kjvVerse(t.ref);
    assert.ok(verse, t.ref);
    if (t.words) { n += 1; assert.ok(flat(verse).includes(flat(t.words)), `${t.ref}: ${t.words}`); }
  }
  assert.ok(n > 30, `${n} quotations`);
});

test('each starter question finds its own sample, and each deep answer ends humbly', () => {
  for (const s of SAMPLES) {
    assert.equal(findSample(s.ask)?.id, s.id);
    const deep = buildSample(s, 'scholar', 'deep');
    assert.ok(deep.some((x) => x.p?.startsWith('**One reading:**')), s.id);
    assert.match(deep.at(-1).p, /not mine to .*(ask the Lord|ask him)\.$/, s.id);
  }
  for (const t of ['how are you', 'take me to the Tree of Life', 'read John 3:16', 'where are we standing', 'tell me about the Gate of Judah']) assert.equal(findSample(t), null, t);
});

test('the check removes a wrong quotation, a verse that does not exist, and an unsupported opening', async () => {
  const good = { p: 'God is light.[[1-john-1:5|God is light]]' };
  const bad = await verify([good, { p: '[[revelation-21:25|the gates are locked at night]].' }, { quote: 'revelation-23:1' }, { h: 'Empty heading' }, { li: ['[[jude-1:99]]', '[[john-11:35|Jesus wept]]'] }], bible);
  assert.equal(bad.removed, 3);
  assert.deepEqual(bad.parts.map((x) => x.kind), ['text', 'heading', 'list']);
  assert.deepEqual(bad.passages.map((x) => x.ref), ['1-john-1:5', 'john-11:35']);
  assert.equal((await verify([{ p: '[[john-3:16|God so loved the city]]' }, good], bible)).found, false);
  assert.equal((await verify([{ quote: 'nowhere-1:1' }], bible)).found, false);
});

test('every passage with a place names a real verse', async () => {
  for (const ref of Object.keys(VERSE_PLACES)) assert.ok(!(await bible.passage(ref)).missing, ref);
});

test('margin notes are not shown as Scripture, and no ordinary verse is changed', () => {
  let trimmed = 0;
  for (const f of readdirSync(join(ROOT, 'data/scrolls'))) for (const l of json(`data/scrolls/${f}`).kjv.split('\n')) {
    const cut = verseOnly(l);
    if (cut !== l) { trimmed += 1; assert.match(l.slice(cut.length), /: (Heb\.|or,) /); assert.match(cut, /[a-z.?!;:,]$/i, l); }
    assert.doesNotMatch(cut, /: ?Heb\.|: or, |…/, `${f} ${l}`);
  }
  assert.ok(trimmed >= 15 && trimmed <= 25, `${trimmed}`);
});

test('chats are saved, searched, archived, restored and deleted', () => {
  const box = new Map();
  const store = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
  let clock = 1000;
  const chats = createChats({ store, now: () => clock++ });
  const a = chats.add('The twelve gates');
  chats.write(a, { you: 'What about the gates?' });
  chats.write(a, { parts: [{ p: 'They are [[revelation-21:21|of one pearl]].' }] });
  const b = chats.add('Hope');
  assert.deepEqual(chats.find().map((c) => c.id), [b, a]);
  assert.deepEqual(chats.find({ words: 'ONE PEARL' }).map((c) => c.id), [a]);
  assert.equal(chats.find({ words: 'zebra' }).length, 0);
  chats.archive(a);
  assert.deepEqual(chats.find().map((c) => c.id), [b]);
  assert.deepEqual(chats.find({ archived: true }).map((c) => c.id), [a]);
  assert.equal(createChats({ store }).get(a).lines.length, 2, 'still there after a reload');
  chats.archive(a, false);
  chats.remove(b);
  assert.deepEqual(chats.find().map((c) => c.id), [a]);
  assert.equal(plainText({ parts: [{ p: '**One** [[a-1:2|two]][[a-1:3]] _three_' }] }), 'One two three');
  box.set('nj.ariel.chats.v1', '{broken');
  assert.equal(createChats({ store }).find().length, 0);
});

test('a full browser drops the oldest archived chat before anything else', () => {
  let saved = null;
  let room = 350;
  const store = { getItem: () => saved, setItem: (_k, v) => { if (v.length > room) throw new Error('full'); saved = v; } };
  let clock = 1;
  const chats = createChats({ store, now: () => clock++ });
  const old = chats.add('Old and archived'); chats.archive(old);
  const mid = chats.add('Older'); const fresh = chats.add('Newest');
  chats.write(fresh, { you: 'x'.repeat(170) });
  assert.equal(chats.get(old), null);
  assert.ok(chats.get(mid) && chats.get(fresh) && chats.saves());
  room = 10;
  chats.write(fresh, { you: 'y' });
  assert.equal(chats.saves(), false);
});

test('days are named the way people name them', () => {
  const today = new Date(2027, 0, 1, 9);
  assert.equal(dayOf(new Date(2027, 0, 1, 1).getTime(), today), 'Today');
  assert.equal(dayOf(new Date(2026, 11, 31, 23).getTime(), today), 'Yesterday');
  assert.equal(dayOf(new Date(2026, 11, 28).getTime(), today), 'December 28, 2026');
});

test('small talk is never refused, and an unknown name is answered honestly', async () => {
  for (const line of ['hi', 'hello ariel', 'how are you doing today?', 'how are you', 'good morning', 'thank you', 'nice to meet you', 'what is your name', 'how was your day', 'tell me a joke', 'good night']) {
    const { tutor } = setup();
    const said = words(await tutor.hear(line));
    assert.doesNotMatch(said, /beyond (my|what)|capacity|can(’|')t help|not able to|I don’t find that/i, `${line} -> ${said}`);
  }
  const { tutor } = setup();
  assert.match(words(await tutor.hear('who was Captain Ahab Starbuck?')), /I don’t find that in the Bible|closest passage/);
});

test('she says plainly that her voice is not connected', async () => {
  const { tutor } = setup();
  assert.match(words(await tutor.hear('voice on')), /isn’t connected yet/);
});

test('Route A Tier A1 clip manifest and 130 Muse Aria MP3 files match exact hashes with zero browser speechSynthesis', async () => {
  const { createHash } = await import('node:crypto');
  const { existsSync } = await import('node:fs');
  const { findAriaClip, ARIA_CLIP_COUNT, ARIA_GREETING_TEXT, ARIA_SAMPLE_TEXT } = await load('clips');
  const manifest = json('assets/audio/ariel-aria/manifest.json');
  assert.equal(manifest.count, 130);
  assert.equal(ARIA_CLIP_COUNT, 130);
  assert.equal(manifest.voice, 'avocado_v2:MAI_01');
  for (const line of manifest.lines) {
    const hit = findAriaClip(line.text);
    assert.ok(hit && hit.id === line.id, `missing clip match for ${line.id}`);
    const mp3Path = join(ROOT, line.clip);
    assert.ok(existsSync(mp3Path), `missing file ${line.clip}`);
    const buf = readFileSync(mp3Path);
    assert.equal(buf.length, line.bytes_48k, `size mismatch ${line.id}`);
    assert.equal(createHash('sha256').update(buf).digest('hex'), line.sha256_mp3_48k, `sha256 mismatch ${line.id}`);
  }
  assert.equal(findAriaClip(ARIA_GREETING_TEXT)?.id, 'a1-greet-01');
  assert.equal(findAriaClip(ARIA_SAMPLE_TEXT)?.id, 'a1-sample-01');
  assert.equal(findAriaClip('This is an unmatched dynamic reply with a name, Jason.'), null);
  const voiceSrc = readFileSync(find('voice'), 'utf8');
  assert.doesNotMatch(voiceSrc, /window\.speechSynthesis|SpeechSynthesisUtterance/);
});
