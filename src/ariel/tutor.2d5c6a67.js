/**
 * ARIEL: the tutor. Pure conversation logic with no DOM and no audio, so it can be
 * tested in Node. The interface sends what the learner did (say, pick, act) and gets
 * back a turn to show and speak:
 *
 *   { parts: [{ say } | { passage }], choices: [text], actions: [{ id, label, primary }], open, tone }
 */
import { LESSONS, STONES, STONE_LOOKS, GATES, PLACES, TOPICS, PEOPLE, CAREFUL } from './lessons.a155ee77.js';
import { normalize } from './bible.b16ebd80.js';
import { createChat, createDecline } from './chat.1ac5f479.js';

const LEVELS = ['new to this', 'know some of it', 'know it well'];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const plain = (s) => normalize(s).replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim();
/** Whole words only, allowing ordinary endings: "fear" finds "fears" and "fearing", never "fearsome". */
const has = (text, k) => new RegExp(`(^|[^a-z])${plain(k)}('?s|es|ed|ing)?($|[^a-z])`).test(text);

const ASK_WORDS = /^(what|why|who|whom|whose|when|where|how|which|is|are|was|were|does|do|did|can|could|should|would|will|tell me|explain|show me|take me|read|open|go to|bring me)\b/;
const CRISIS = /\b(suicid\w*|kill (myself|me)|end my life|end it all|want to die|wanna die|better off dead|hurt(ing)? myself|harm(ing)? myself|self[- ]harm|cut(ting)? myself|don'?t want to (live|be alive))\b/;

export function pickByLevel(v, level) {
  if (!Array.isArray(v)) return v;
  return v[Math.min(level, v.length - 1)];
}

/** Matches a spoken or typed answer to one of the options. Returns an index or -1. */
export function matchOption(text, options) {
  const t = plain(text);
  const ord = t.match(/^(?:the |option |number |answer |letter |i think |it's |maybe )*(a|b|c|1|2|3|one|two|three|first|second|third|last)(?: one| option)?$/);
  if (ord) {
    const i = { a: 0, 1: 0, one: 0, first: 0, b: 1, 2: 1, two: 1, second: 1, c: 2, 3: 2, three: 2, third: 2, last: options.length - 1 }[ord[1]];
    return i < options.length ? i : -1;
  }
  const small = new Set('the a an of to in it is was and not for his that they with on by at he she from who be are there their'.split(' '));
  const words = (s) => plain(s).split(' ').filter((w) => w.length > 2 && !small.has(w)).map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s|'s)$/, '') : w));
  const said = new Set(words(t));
  if (!said.size) return -1;
  const scores = options.map((o) => {
    const w = [...new Set(words(o))];
    const hit = w.filter((x) => said.has(x)).length;
    return hit ? hit / w.length + hit / said.size : 0;
  });
  const top = Math.max(...scores);
  const at = scores.indexOf(top);
  const next = Math.max(0, ...scores.filter((_, i) => i !== at));
  return top >= 0.5 && top - next >= 0.15 ? at : -1;
}

export function matchHeard(text, heard) {
  const t = ` ${plain(text)} `;
  let best = null;
  for (const h of heard) {
    const n = h.k.filter((k) => new RegExp(`[^a-z]${plain(k)}${k.length < 4 ? '[^a-z]' : ''}`).test(t)).length;
    if (n && (!best || n > best.n)) best = { n, r: h.r };
  }
  return best?.r || null;
}

function shuffled(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export function createLearner(store) {
  const d = { met: false, name: null, skill: 0, done: {}, missed: {}, last: null, recalled: {}, visits: 0, ...(store.load() || {}) };
  const save = () => store.save(d);
  return {
    data: d,
    save,
    level: () => clamp(Math.round(d.skill), 0, 2),
    setLevel(n) { d.skill = clamp(n, 0, 2); save(); },
    answered(lessonId, firstTry) {
      const before = clamp(Math.round(d.skill), 0, 2);
      d.skill = clamp(d.skill + (firstTry ? 0.25 : -0.25), 0, 2);
      if (!firstTry) d.missed[lessonId] = (d.missed[lessonId] || 0) + 1;
      save();
      return clamp(Math.round(d.skill), 0, 2) - before;
    },
    finish(id) { d.done[id] = Date.now(); d.last = null; save(); },
    isDone: (id) => Boolean(d.done[id]),
    doneCount: () => LESSONS.filter((l) => d.done[l.id]).length,
    next: () => LESSONS.find((l) => !d.done[l.id]) || null,
    /** Something worth asking again: a lesson that gave trouble first, then the one seen longest ago. */
    toReview(exceptId) {
      return LESSONS.filter((l) => d.done[l.id] && l.id !== exceptId && !(d.recalled[l.id] > d.done[l.id]))
        .sort((a, b) => (d.missed[b.id] || 0) - (d.missed[a.id] || 0) || d.done[a.id] - d.done[b.id])[0] || null;
    },
    recalled(id, ok) {
      d.recalled[id] = Date.now();
      if (ok) delete d.missed[id]; else d.missed[id] = (d.missed[id] || 0) + 1;
      save();
    },
    reset() { Object.assign(d, { skill: 0, done: {}, missed: {}, recalled: {}, last: null }); save(); },
  };
}

export function createTutor({ bible, city, learner, journal, control }) {
  let run = null; // the lesson in progress
  let quiz = null; // a one-off recall question
  let pending = null; // { type, ... } what the last turn is waiting for
  let lastTurn = null;
  let offered = null;
  const chat = createChat();
  const decline = createDecline();
  const topicSeen = new Map();

  const level = () => learner.level();
  const L = (v) => pickByLevel(v, level());
  const say = (text) => ({ say: text });
  const read = async (ref, opts) => ({ passage: await bible.passage(ref, opts) });
  const named = () => (learner.data.name ? `, ${learner.data.name}` : '');

  const act = {
    lesson: (l, label) => ({ id: `lesson:${l.id}`, label: label || `Begin “${l.title}”`, primary: true }),
    lessons: { id: 'lessons', label: 'See all twelve' },
    look: { id: 'looking', label: 'Ask about what I’m looking at' },
    story: { id: 'story', label: 'Tell me a story here' },
    on: { id: 'on', label: 'Go on', primary: true },
  };

  function turn(parts, extra = {}) {
    lastTurn = { parts: parts.filter(Boolean), choices: [], actions: [], open: false, tone: 'warm', ...extra };
    return lastTurn;
  }

  // ---------------------------------------------------------------- greeting

  function greet() {
    pending = null;
    const d = learner.data;
    d.visits += 1;
    learner.save();
    if (!d.met) {
      pending = { type: 'level' };
      return turn([
        say('Peace to you. I’m Ariel, and I teach in this city. My name is an old name for Jerusalem itself.'),
        say('I can walk with you, one place at a time, and we’ll read what John saw. How well do you know the Bible?'),
      ], { choices: ['It’s new to me', 'I know some of it', 'I know it well'], open: true });
    }
    const here = city.here();
    if (d.last && !learner.isDone(d.last.id)) {
      const l = LESSONS.find((x) => x.id === d.last.id);
      return turn([say(`Welcome back${named()}. We were in the middle of “${l.title}.” Shall we pick it up?`)], { actions: [act.lesson(l, 'Pick it up'), act.look, act.lessons], open: true });
    }
    const n = learner.next();
    const count = learner.doneCount();
    if (!n) return turn([say(`Welcome back${named()}. All twelve stones are lit. We can go back to any of them, or you can simply ask me something.`)], { actions: [act.lessons, act.look, { id: 'quiz', label: 'Ask me a question' }], open: true });
    return turn([say(count
      ? `Welcome back${named()}. ${count === 1 ? 'One stone is' : `${count} stones are`} lit. Next is “${n.title}.” ${n.promise}`
      : `Good to see you${named()}. We are by ${here.spoken}. Shall we begin with the first lesson?`)],
    { actions: [act.lesson(n), act.look, act.lessons], open: true });
  }

  function setLevel(i) {
    learner.setLevel(i);
    learner.data.met = true;
    learner.save();
    pending = null;
    const n = learner.next() || LESSONS[0];
    return turn([
      say(['Then you get to see it all for the first time. I’ll keep it simple, and there are no silly questions.', 'Good. Then some of this will feel familiar, and I hope some of it won’t.', 'Good. Then I’ll go deeper and show you how the pieces connect. Tell me if it’s too much, or not enough.'][i]),
      say(`There are twelve lessons, one for each foundation stone. The first is “${n.title}.” Or just wander, and ask me about anything you see.`),
    ], { actions: [act.lesson(n), act.look, act.lessons], open: true });
  }

  // ---------------------------------------------------------------- lessons

  async function startLesson(id, { resume = true } = {}) {
    const l = LESSONS.find((x) => x.id === id);
    const lv = level();
    const steps = l.steps.filter((s) => (s.lv || 0) <= lv && (s.max ?? 2) >= lv);
    const saved = learner.data.last;
    const at = resume && saved?.id === id && saved.at < steps.length ? saved.at : 0;
    run = { l, steps, i: at, tries: 0 };
    quiz = null;
    learner.data.met = true;
    learner.data.last = { id, at };
    learner.save();
    const away = !l.zones.includes(city.here().key);
    if (away) city.travel(l.go);
    const intro = [];
    const review = at === 0 ? learner.toReview(id) : null;
    if (review) {
      quiz = { l: review, back: true, opts: shuffled(review.recall.opts) };
      pending = { type: 'recall' };
      return turn([say(`${away ? `Come with me to ${l.place}. ` : ''}While we settle in, one question from “${review.title}.”`), say(review.recall.ask)], { choices: quiz.opts, open: true });
    }
    if (away) intro.push(say('Come with me.'));
    return continueLesson(intro);
  }

  /** Runs forward until something needs the learner, with at most one new reading per turn. */
  async function continueLesson(before = []) {
    const parts = [...before];
    const extra = { actions: [], choices: [], open: false };
    let reads = 0;
    while (run.i < run.steps.length) {
      const s = run.steps[run.i];
      if (s.t === 'read' && reads) { extra.actions.push(act.on); pending = { type: 'on' }; break; }
      run.i += 1;
      learner.data.last = { id: run.l.id, at: run.i - 1 };
      if (s.t === 'say') parts.push(say(L(s.say)));
      else if (s.t === 'look') {
        parts.push(say(L(s.say)));
        run.look = s;
        extra.actions.push({ id: 'show', label: s.label });
      } else if (s.t === 'read') {
        parts.push(say(L(s.lead)), await read(s.ref, { upto: s.upto }));
        reads += 1;
      } else if (s.t === 'notice') {
        parts.push(say(L(s.ask)));
        extra.open = true;
        extra.actions.push({ id: 'pass', label: 'I’m not sure' });
        pending = { type: 'notice', s };
        break;
      } else if (s.t === 'choose') {
        run.tries = 0;
        const opts = shuffled(s.optsBy ? pickByLevel(s.optsBy, level()) : s.opts);
        parts.push(say(L(s.ask)));
        extra.choices = opts.map((o) => o.x);
        extra.open = true;
        pending = { type: 'choose', s, opts, out: new Set() };
        break;
      } else if (s.t === 'reflect') {
        parts.push(say(L(s.ask)));
        extra.open = true;
        extra.actions.push({ id: 'pass', label: 'I’ll keep it to myself' });
        pending = { type: 'reflect', s };
        break;
      }
    }
    learner.save();
    if (run.i >= run.steps.length && !['notice', 'choose', 'reflect', 'on'].includes(pending?.type)) return finishLesson(parts);
    return turn(parts, extra);
  }

  async function finishLesson(before = []) {
    const { l } = run;
    const again = learner.isDone(l.id);
    learner.finish(l.id);
    run = null;
    pending = null;
    const n = learner.next();
    const stone = STONES[LESSONS.indexOf(l)].name.toLowerCase();
    const parts = [...before];
    if (!again) parts.push(say(n ? `That stone is lit now. It’s ${/^[aeiou]/.test(stone) ? 'an' : 'a'} ${stone}. Here is one line to carry with you.` : 'And that is the twelfth stone. Every one of them is lit. Here is one line to carry with you.'));
    else parts.push(say('Good to come back to that one. Here is its line again.'));
    parts.push(await read(l.seal, { maxVerses: 1 }));
    if (n) return turn(parts, { actions: [act.lesson(n, `Next: “${n.title}”`), act.story, { id: 'rest', label: 'Stay here a while' }], open: true, tone: 'lit', lit: l.id });
    return turn(parts, { actions: [{ id: 'quiz', label: 'Ask me a question' }, act.lessons], open: true, tone: 'lit', lit: l.id });
  }

  async function answerChoice(i) {
    const { opts, s, out } = pending;
    const o = opts[i];
    if (o.ok) {
      const shift = learner.answered(run.l.id, run.tries === 0);
      pending = null;
      const parts = [say(o.r)];
      if (shift > 0) parts.push(say('You’re ready for a little more, so I’ll go deeper from here.'));
      return { ...(await continueLesson(parts)), tone: 'right' };
    }
    run.tries += 1;
    out.add(i);
    if (run.tries >= 2) {
      const right = opts.find((x) => x.ok);
      learner.answered(run.l.id, false);
      pending = null;
      return continueLesson([say(o.r), say(`Let me help. The answer I had in mind is this: ${right.x.replace(/\.$/, '')}. ${right.r.replace(/^(Yes|Right|Exactly|That is it)[.,]\s*/, '').replace(/^\w/, (c) => c.toUpperCase())}`)]);
    }
    return turn([say(o.r), say(L(s.ask))], { choices: opts.map((x) => x.x), ruledOut: [...out], actions: [{ id: 'hint', label: 'Give me a hint' }], open: true, tone: 'gentle' });
  }

  const THANKS = ['Thank you for telling me that.', 'I’m glad you said it out loud.', 'That’s worth holding on to.'];

  async function answerOpen(text) {
    const { type, s } = pending;
    if (type === 'notice') {
      pending = null;
      return continueLesson([say(matchHeard(text, s.heard) || s.other)]);
    }
    const { l } = run;
    pending = { type: 'keep', text, chapterId: l.seal.split(':')[0], ask: L(s.ask) };
    const thanks = THANKS[learner.doneCount() % THANKS.length];
    return turn([say(`${thanks} Would you like to keep it in your study journal? It stays on this device.`)], { actions: [{ id: 'keep', label: 'Keep it', primary: true }, { id: 'nokeep', label: 'No, just between us' }] });
  }

  function back(parts) {
    // Return to whatever question was open before the learner asked something else.
    if (pending?.type === 'choose') return turn([...parts, say(`Now, back to our question. ${L(pending.s.ask)}`)], { choices: pending.opts.map((o) => o.x), ruledOut: [...pending.out], open: true });
    if (pending?.type === 'notice' || pending?.type === 'reflect') return turn([...parts, say(`And I still want to hear your answer. ${L(pending.s.ask)}`)], { actions: [{ id: 'pass', label: 'Skip it' }], open: true });
    if (pending?.type === 'recall') return turn([...parts, say(`Now, back to our question. ${quiz.l.recall.ask}`)], { choices: quiz.opts, open: true });
    if (pending?.type === 'level') return turn([...parts, say('And tell me, how well do you know the Bible?')], { choices: ['It’s new to me', 'I know some of it', 'I know it well'], open: true });
    if (pending?.type === 'keep') return turn([...parts, say('Shall I keep what you told me in your journal?')], { actions: [{ id: 'keep', label: 'Keep it', primary: true }, { id: 'nokeep', label: 'No, just between us' }] });
    if (run) return turn(parts, { actions: [{ id: 'on', label: 'Back to the lesson', primary: true }], open: true });
    return null;
  }

  // ---------------------------------------------------------------- recall

  function askRecall() {
    const l = learner.toReview() || LESSONS.filter((x) => learner.isDone(x.id))[Math.floor(Math.random() * Math.max(1, learner.doneCount()))];
    if (!l) return turn([say('Let’s learn something first, and then I’ll have something to ask you.')], { actions: [act.lesson(learner.next())], open: true });
    quiz = { l, back: false, opts: shuffled(l.recall.opts) };
    pending = { type: 'recall' };
    return turn([say(l.recall.ask)], { choices: quiz.opts, open: true });
  }

  async function answerRecall(i) {
    const { l, back: resume, opts } = quiz;
    const ok = opts[i] === l.recall.opts[0];
    learner.recalled(l.id, ok);
    quiz = null;
    pending = null;
    const line = say(ok ? `Yes. ${l.recall.r}` : `Not quite, and that’s a good reason to ask. ${l.recall.r}`);
    if (resume) return { ...(await continueLesson([line, say(`Now, “${run.l.title}.”`)])), tone: ok ? 'right' : 'gentle' };
    return turn([line], { actions: [{ id: 'quiz', label: 'Another one' }, act.lessons], open: true, tone: ok ? 'right' : 'gentle' });
  }

  // ---------------------------------------------------------------- places

  const lessonFor = (key) => LESSONS.find((l) => l.zones.includes(key));

  async function describe(m, { at = true } = {}) {
    const parts = [];
    const actions = [];
    const l = lessonFor(m.key);
    if (/^pgate_/.test(m.key)) {
      const order = Number(m.key.slice(6));
      const g = GATES[order - 1];
      parts.push(say(`${at ? 'This is' : 'That is'} the Gate of ${g.tribe}. Its foundation stone is ${STONES[order - 1].name.toLowerCase()}.`), say(g.note), await read(g.ref));
    } else if (/door_/.test(m.key)) {
      const door = m.key.replace(/^(in_d_|d_|door_)/, '');
      const d = city.findKey(`door_${door}`);
      if (d) {
        const first = bible.parseRef(d.reference);
        parts.push(say(`${at ? 'This is' : 'That is'} ${d.name}. The room is built around one passage.`));
        if (first) parts.push(await read({ ...first, v2: Math.min(first.v2 || first.v1 || 3, (first.v1 || 1) + 2) }));
        actions.push({ id: `door:${door}`, label: 'Open the door' });
      }
    } else if (/^sc_/.test(m.key)) {
      parts.push(say(`${m.name} is one of twelve harbor cities out on the water, and it takes its color from the foundation stone ${m.stone ? m.stone.toLowerCase() : 'of its gate'}. John doesn’t describe these. They are this artist’s way of picturing the nations walking in the city’s light.`), await read('revelation-21:24'));
    } else if (PLACES[m.key]) {
      const p = PLACES[m.key];
      parts.push(say(p.note), await read(p.ref), say(p.q));
    } else if (l) {
      parts.push(say(`${at ? 'We are at' : 'That is'} ${m.spoken || m.name}. ${l.promise}`), await read(l.seal));
    } else if (m.key === 'river') {
      const r = LESSONS.find((x) => x.id === 'river');
      parts.push(say(`That is the River of the Water of Life. ${r.promise}`), await read(r.seal));
      actions.push(act.lesson(r));
    } else {
      parts.push(say(`We are in ${m.spoken || m.name}. The street under you is John’s street of gold.`), await read('revelation-21:21'));
    }
    if (l && !learner.isDone(l.id)) actions.unshift(act.lesson(l));
    else if (l) actions.push(act.story);
    return { parts, actions };
  }

  /** When the city's reader is open, that chapter is what they are looking at. */
  async function openChapter(chapterId) {
    const p = await bible.passage(chapterId, { maxVerses: 2 });
    const gate = GATES[p.gateIndex - 1]?.tribe;
    const about = p.theme && !/[…:]/.test(p.theme) ? ` In a line: ${p.theme.replace(/\.$/, '').replace(/^The /, 'the ')}.` : '';
    return respond([
      say(`You have ${p.chapterLabel} open, from the shelves at the Gate of ${gate}.${about}`), { passage: p },
      say(L(['Read a little further, then tell me: who is speaking, and to whom?', 'As you read on, watch for a word that keeps coming back. What is it?', 'As you read, ask where you have heard this before. What does it remind you of?'])),
    ], { actions: [act.look], open: true });
  }

  async function lookingAt() {
    const reading = city.readerChapter?.();
    if (reading) return openChapter(reading);
    const h = city.here();
    const target = h.looking || h;
    const same = target.key === h.key;
    const d = await describe(target, { at: same });
    if (!same) d.actions.push({ id: `go:${target.key}`, label: 'Take me there' });
    return respond(d.parts, { actions: d.actions.slice(0, 3), open: true });
  }

  async function whereAmI() {
    const h = city.here();
    const d = await describe(h);
    return respond(d.parts, { actions: [...d.actions.slice(0, 2), act.look], open: true });
  }

  function tellStory() {
    const h = city.here();
    const l = lessonFor(run ? run.l.zones[0] : h.key) || (lastStory ? LESSONS[(LESSONS.indexOf(lastStory) + 1) % 12] : learner.next()) || LESSONS[0];
    lastStory = l;
    const acts = learner.isDone(l.id) ? [{ id: 'story', label: 'Another story' }, act.look] : [act.lesson(l), { id: 'story', label: 'Another story' }];
    return respond([say(l.story), say(`I’ve told that in my own words. The passage itself is ${speakRef(l.seal)}.`)], { actions: acts, open: true });
  }
  let lastStory = null;

  const speakRef = (id) => { const r = bible.parseId(id); return `${r.book.slug === 'psalms' ? 'Psalm' : r.book.name} ${r.chapter}`; };

  function respond(parts, extra) {
    return back(parts) || turn(parts, extra);
  }

  // ---------------------------------------------------------------- questions

  function findAsk(t) {
    const pool = run ? [run.l, ...LESSONS.filter((l) => l !== run.l)] : LESSONS;
    let best = null;
    pool.forEach((l, li) => l.asks.forEach((a) => {
      if (!a.k.every((k) => has(t, k))) return;
      const score = a.k.join('').length + (run && li === 0 ? 3 : 0);
      if (!best || score > best.score) best = { a, score };
    }));
    return best?.a || null;
  }

  function findIn(list, t) {
    let best = null;
    for (const x of list) for (const k of x.k) if (has(t, k) && (!best || k.length > best.n)) best = { x, n: k.length };
    return best?.x || null;
  }

  async function passageTurn(ref) {
    const p = await bible.passage(ref, { maxVerses: ref.v1 ? 8 : 4 });
    if (p.missing) return respond([say(`${p.chapterLabel} doesn’t go that far in this translation. Shall I open the chapter?`)], { actions: [{ id: `open:${p.chapterId}`, label: `Open ${p.chapterLabel}`, primary: true }], open: true });
    return respond([
      say(p.clipped ? `Here is how ${ref.v1 ? 'it' : p.chapterLabel} begins.` : 'Here it is.'), { passage: p },
      say(L(['What stands out to you?', 'What do you notice that you might have read past before?', 'What word in there would you want to ask about?'])),
    ], { actions: [{ id: `open:${p.chapterId}`, label: `Open ${p.chapterLabel}` }], open: true });
  }

  async function answerTopic(x) {
    const n = topicSeen.get(x) || 0;
    topicSeen.set(x, n + 1);
    const ref = x.refs[n % x.refs.length];
    offered = { x, used: new Set([ref]) };
    return respond([say(x.say), await read(ref), say(x.q)], { actions: [{ id: 'more', label: 'Another passage' }], open: true });
  }

  async function morePassage() {
    if (!offered) return whereAmI();
    const ref = offered.x.refs.find((r) => !offered.used.has(r));
    if (!ref) return respond([say('Those are the ones I’d start with. You could sit with one of them for a while. Or ask me about something nearby.')], { actions: [act.look], open: true });
    offered.used.add(ref);
    return respond([await read(ref)], { actions: [{ id: 'more', label: 'Another passage' }], open: true });
  }

  function whoAmI() {
    return respond([say('I’m Ariel. Isaiah uses my name for Jerusalem, the city where David dwelt. I’m here to walk with you, read with you, and ask you good questions.'), say('What brought you here today?')], { actions: [act.look, act.lessons], open: true });
  }

  let lineAt = 0;
  const pickLine = (list) => list[lineAt++ % list.length];

  /** During an open lesson question a short line like "beautiful" or "peace" is an answer, not chatter. */
  const openAnswer = (t) => ['notice', 'reflect'].includes(pending?.type) && t.split(' ').length <= 2 && !/^(hi|hello|hey|thanks|thank you)\b/.test(t);

  const HELP = 'You can ask what you’re looking at. You can say “take me to the Tree of Life,” or “read John 3:16.” You can bring me a word, like hope, or fear, or forgiveness. Or say “teach me,” and we’ll walk through the lessons.';

  /** Ordinary talk gets an ordinary answer. If a lesson question is open, it is asked again afterward. */
  function smallTalk(t) {
    const busy = ['choose', 'notice', 'reflect', 'recall', 'level', 'keep', 'on'].includes(pending?.type);
    const r = chat.reply(t, { name: learner.data.name, count: learner.doneCount(), busy });
    if (!r) return null;
    if (r.name) { learner.data.name = r.name; learner.save(); }
    if (r.id === 'okay' && pending?.type === 'on') return actOn('on');
    if (r.id === 'hard') return respond([say(r.text)], { actions: [{ id: 'comfort', label: 'Read me something gentle', primary: true }], open: true, tone: 'gentle' });
    if (r.id === 'bye') return turn([say(r.text)], { actions: [{ id: 'away', label: 'Put Ariel away', primary: true }], open: true, tone: 'rest' });
    const n = learner.next();
    return respond([say(r.text)], { actions: [act.look, ...(n ? [act.lesson(n)] : [act.lessons])], open: true });
  }

  async function converse(raw) {
    // Browsers hear her name several ways. Take it off either end, then any throat-clearing before a real request.
    const NAME = '(ariel|arielle|ariell|aerial|arial|areal)';
    raw = raw.replace(new RegExp(`^\\s*${NAME}[\\s,.!?]+(?=\\S)`, 'i'), '').replace(new RegExp(`^(\\s*(?:hey|hi|hello|ok|okay|thanks|thank you|good (?:morning|afternoon|evening|night)|so|well)[\\s,.!]+)${NAME}\\b[\\s,.!?]*`, 'i'), '$1').replace(new RegExp(`(\\S)[\\s,]+${NAME}([.!?]*)\\s*$`, 'i'), '$1$3').trim() || raw;
    const hello = raw.match(/^\s*(hi|hello|hey|good (morning|afternoon|evening))\b[\s,.!]*/i);
    if (hello && raw.length > hello[0].length && !/^\s*(there|again|friend|everyone|my friend|to you)\b[\s.!]*$/i.test(raw.slice(hello[0].length))) raw = raw.slice(hello[0].length);
    raw = raw.replace(/^\s*((ok|okay|so|well|um+|uh+|wait|hold on|actually|and|but|please)[\s,.!]+)+(?=\S)/i, (m, _a, _b, _at, all) => (/^(and|what about|how about) you\b/i.test(all.trim()) ? m : '')) || raw;
    raw = raw.replace(/^(can|could|will|would) you (please |just )?(?=(explain|tell|show|read|take|teach|find|open|describe|give me a (verse|story|psalm|lesson))\b)/i, '');
    const t = plain(raw);
    const isQuestion = ASK_WORDS.test(t) || raw.trim().endsWith('?');

    if (CRISIS.test(normalize(raw))) {
      return turn([
        say('I’m really glad you told me. This matters more than any lesson, and you deserve a real person right now. I’m not one.'),
        say('If you might act on this, please call your local emergency number. In the United States or Canada you can call or text 988 at any hour. Anywhere else, findahelpline.com lists free lines by country. If someone you trust is near, go to them now.'),
      ], { actions: [{ id: 'comfort', label: 'Read me something gentle' }], open: true, tone: 'gentle' });
    }

    // Things that steer Ariel herself.
    if (/^(please )?(stop|quiet|hush|be quiet|shh+|pause|enough|stop talking)$/.test(t)) { control.quiet(); return null; }
    if (/^(please )?(hide|go away|close|dismiss|leave me)( now| ariel| please| yourself)*$/.test(t)) { control.hide(); return null; }
    if (/^(please )?(mute|be silent|no voice|voice off|stop speaking)( yourself| please)?$/.test(t)) { control.mute(true); return respond([say(control.canSpeak?.() ? 'I’ll keep to writing. Turn my voice back on whenever you like.' : 'I’m only writing for now, so there’s nothing to turn off. My voice isn’t connected yet.')], { open: true }); }
    if (/^(unmute|voice on|speak|speak to me)$/.test(t)) { control.mute(false); return respond([say(control.canSpeak?.() ? 'Here I am. Can you hear me?' : 'I’d like to, but my voice isn’t connected yet. For now I’ll write to you.')], { open: true }); }
    if (control.canSpeak?.() && /\b(slower|slow down|too fast)\b/.test(t)) { control.pace(-1); return respond([say('Of course. I’ll take my time. Is this better?')], { open: true }); }
    if (control.canSpeak?.() && /\b(faster|speed up|too slow)\b/.test(t)) { control.pace(1); return respond([say('All right, a little quicker. How is this?')], { open: true }); }
    if (/^(please )?(repeat|say that again|again|say it again|repeat that|what did you say|pardon|come again|one more time)( please)?$/.test(t)) return lastTurn ? { ...lastTurn, repeat: true } : greet();
    if (/\b(simpler|too hard|easier|don't understand|do not understand|confus)/.test(t)) {
      learner.setLevel(level() - 1);
      if (run) { const { l } = run; learner.data.last = null; pending = null; return startLesson(l.id, { resume: false }).then((x) => ({ ...x, parts: [say('Let’s take it more simply, from the top.'), ...x.parts] })); }
      return respond([say('I’ll keep things simpler. Which part lost you?')], { open: true });
    }
    if (/\b(go deeper|deeper|harder|too easy|more advanced)\b/.test(t)) { learner.setLevel(level() + 1); return respond([say('Good. I’ll bring in more of the connections from here on.')], { open: true, actions: run ? [] : [act.lesson(learner.next() || LESSONS[0])] }); }
    const nm = normalize(raw).match(/^(?:my name is|call me|you can call me)\s+([a-z][a-z'-]{1,20})\b/);
    if (nm) { learner.data.name = nm[1].replace(/^\w/, (c) => c.toUpperCase()); learner.save(); return respond([say(`${learner.data.name}. I’ll remember. What would you like to see first?`)], { actions: [act.look, act.lesson(learner.next() || LESSONS[0])], open: true }); }

    if (/\b(leave|quit|end|exit|stop) (the |this )?lesson\b/.test(t)) return actOn('leave');
    const careful = findIn(CAREFUL, t);
    if (careful) return respond([say(careful.say), await read(careful.ref)], { open: true, tone: 'gentle' });

    if (/\b(lost|losing|buried|miss|died|passed away|passed on)\b/.test(t) && /\b(mother|mom|mum|father|dad|wife|husband|son|daughter|baby|child|brother|sister|friend|grandmother|grandfather|grandma|grandpa|him|her|passed)\b/.test(t)) return answerTopic(TOPICS.find((x) => x.k.includes('grief')));
    const both = chat.courtesy(t);
    if (both?.rest) {
      const got = await converse(both.rest);
      return got && { ...got, parts: [say(`I’m well${named()}, thank you for asking.`), ...got.parts] };
    }
    if (!openAnswer(t)) {
      const talk = smallTalk(t);
      if (talk) return talk;
    }

    // Answers to whatever she just asked.
    if (pending?.type === 'level') {
      const i = matchOption(raw, ['new to me first time never beginner nothing', 'some of it a little bit', 'know well very lot']);
      if (/\b(new|never|first time|beginner|nothing|not at all|not much|no)\b/.test(t)) return setLevel(0);
      if (/\b(some|little|bit|somewhat|parts?)\b/.test(t)) return setLevel(1);
      if (/\b(well|very|lot|years|pastor|study|studied)\b/.test(t)) return setLevel(2);
      if (i >= 0) return setLevel(i);
      learner.data.met = true;
      learner.save();
      pending = null;
    }
    if (pending?.type === 'keep' && /^(yes|yeah|yep|sure|please|ok|okay|keep|save)/.test(t)) return actOn('keep');
    if (pending?.type === 'keep' && /^(no|nope|nah|don't)/.test(t)) return actOn('nokeep');
    if (pending?.type === 'choose' || pending?.type === 'recall') {
      const opts = pending.type === 'recall' ? quiz.opts : pending.opts.map((o) => o.x);
      if (/\bhint\b/.test(t)) return actOn('hint');
      if (/^(go on|continue|next|keep going|ready|yes|no|yeah|okay|ok)$/.test(t)) return back([]);
      if (/^(i )?(don't know|dont know|not sure|no idea|i'm not sure|skip|pass|idk)/.test(t)) return actOn(pending.type === 'choose' ? 'hint' : 'giveup');
      const i = matchOption(raw, opts);
      if (i >= 0 && !(isQuestion && /\b(you|mean|why)\b/.test(t))) return pending.type === 'recall' ? answerRecall(i) : answerChoice(i);
    }
    if ((pending?.type === 'notice' || pending?.type === 'reflect') && !(isQuestion && raw.trim().endsWith('?')) && !/^(take me|read|show me|open|where am i|what (is|are|am)|who (is|are|was)|tell me (a|the|about))\b/.test(t)) {
      if (/^(skip|pass|next|continue|go on|move on|i'd rather not|no thanks)/.test(t)) return actOn('pass');
      return answerOpen(raw.trim());
    }

    // Moving on.
    if (/^(continue|go on|next|keep going|carry on|ok|okay|yes|yeah|yep|sure|ready|let's go|lets go|begin|start|please do)\b[ a-z]*$/.test(t) && t.split(' ').length < 5) {
      if (run) return actOn('on');
      const primary = lastTurn?.actions.find((a) => a.primary) || lastTurn?.actions[0];
      if (primary) return actOn(primary.id);
    }

    // Reading.
    const ref = bible.parseRef(raw);
    if (ref) return passageTurn(ref);

    // Going.
    const go = /\b(take|bring|fly|go|walk|travel|lead|guide|visit|return|back|jump)\b/.test(t) || /^(show me|where is|where's|find)\b/.test(t);
    const place = city.findPlace(t);
    if (go && place) {
      if (/^(where is|where's)/.test(t)) return respond([say(`I can take you to ${place.name}. Shall we go?`)], { actions: [{ id: `go:${place.key}`, label: 'Take me there', primary: true }], open: true });
      return actOn(`go:${place.key}`);
    }
    if (/\b(fly|wings|above the city|birds? eye)\b/.test(t) && !/\bangel/.test(t)) { city.fly(); return respond([say('Up we go. From here you can see the whole city, foursquare, the way John was shown it.')], { actions: [{ id: 'land', label: 'Land again' }], open: true }); }
    if (/^(land|come down|set me down)/.test(t)) return actOn('land');

    // Here and now.
    const reading = city.readerChapter?.();
    if (reading && /\b(this (chapter|passage|verse|page|mean)|chapter|reading|it mean|explain (this|it)|what is this about)\b/.test(t)) return openChapter(reading);
    if (/\b(looking at|what('?s| is| are) (this|that|these|those)|see (over )?there|in front of me|ahead of me)\b/.test(t)) return lookingAt();
    if (/\b(where am i|where are we|this place|tell me about (here|this)|about here)\b/.test(t)) return whereAmI();
    if (/\bstory\b/.test(t)) return tellStory();
    if (/\b(quiz|test me|ask me)\b/.test(t)) return askRecall();
    if (/\b(teach|lesson|learn|tutor|start|begin)\b/.test(t)) {
      const l = LESSONS.find((x) => plain(x.title).split(' ').some((w) => w.length > 4 && t.includes(w))) || (place && lessonFor(place.key)) || learner.next() || LESSONS[0];
      return startLesson(l.id);
    }

    // Who she is.
    if (/\b(who|what) are you\b|\byour name\b/.test(t)) return whoAmI();
    if (/^(help|what can you do|what can i (do|say|ask)|how does this work|options)/.test(t)) return respond([say(HELP)], { actions: [act.look, act.lesson(learner.next() || LESSONS[0]), act.lessons], open: true });
    if (/\b(is this|will it|does it) (really )?(what )?(heaven|real|accurate|look like)/.test(t)) return respond([say('Nobody can show you exactly. John kept reaching for “like”: like glass, like crystal, like jasper. This city is an artist’s attempt to take his words seriously. Where it goes past what he wrote, I’ll try to tell you.'), await read('1-corinthians-2:9')], { actions: [act.look], open: true });

    // Questions with a prepared answer.
    const ask = findAsk(t);
    if (ask) return respond([say(ask.a), await read(ask.ref)], { actions: [act.look], open: true });
    const story = findIn(PEOPLE, t);
    if ((/\b(what|who|why|tell|about|mean)\b/.test(t) || place) && !(story && !/\bgate\b/.test(t))) {
      const gi = GATES.findIndex((g) => has(t, g.tribe.toLowerCase()));
      if (gi >= 0) {
        const d = await describe({ key: `pgate_${gi + 1}` }, { at: false });
        d.parts.splice(0, 2, say(GATES[gi].note), say(`His name is on gate ${gi + 1}, over ${STONES[gi].name.toLowerCase()}.`));
        return respond(d.parts, { actions: [{ id: `go:pgate_${gi + 1}`, label: 'Take me to that gate' }], open: true });
      }
      const si = STONES.findIndex((s) => has(t, s.name.toLowerCase()));
      if (si >= 0) return respond([say(`${STONES[si].name} is foundation stone number ${si + 1} in John’s list.`), say(STONE_LOOKS[si]), say(`Here it’s set beneath the Gate of ${GATES[si].tribe}.`), await read('revelation-21:19-20')], { actions: [{ id: `go:pgate_${si + 1}`, label: 'Show me that gate' }], open: true });
    }
    if (/\bbored?\b|\bsurprise me\b|\banything\b$/.test(t)) return tellStory();
    const person = findIn(PEOPLE, t);
    const topic = findIn(TOPICS, t);
    // "I'm afraid" is about the learner; "tell me about Peter" is about Peter.
    if (person && !(topic && /\b(i|i'm|im|me|my)\b/.test(t) && !/^(tell|teach|show|read) me\b/.test(t))) return respond([say(person.say), await read(person.ref), say(L(['What would you have done?', 'What do you notice there?', 'Where else in the Bible do you hear an echo of that?']))], { actions: [act.look], open: true });
    if (topic) return answerTopic(topic);
    if (place) { const d = await describe(place, { at: place.key === city.here().key }); return respond(d.parts, { actions: [{ id: `go:${place.key}`, label: 'Take me there' }, ...d.actions].slice(0, 3), open: true }); }

    // Something she has no prepared answer for: say so, and look in the text itself.
    const found = await bible.search(raw).catch(() => []);
    const good = found.filter((f) => f.sure);
    if (good.length) {
      const f = good[0];
      const r = bible.parseId(f.id);
      const v = f.verse && String(f.verse).match(/^(\d+)(?:-(\d+))?/);
      const p = await bible.passage(v ? { ...r, v1: Number(v[1]), v2: Math.min(Number(v[2] || v[1]), Number(v[1]) + 2) } : r, { maxVerses: 3 });
      return respond([say('I don’t have a lesson on that, so I won’t guess. But I looked, and this is the closest passage I found.'), { passage: p }, say('Is that near what you meant?')], { actions: [{ id: `open:${p.chapterId}`, label: `Open ${p.chapterLabel}` }, act.look], open: true });
    }
    if (!isQuestion && t.split(' ').length > 3 && !/^(can|could|would|will) you\b|^(write|make|give|calculate|book|order|play|translate)\b/.test(t)) return respond([say(pickLine(['Tell me more. What stayed with you from it?', 'I’m listening. What made you think of that?', 'I’d like to hear more. If you had to put it in one word, what would it be?']))], { actions: [act.look], open: true });
    const lines = decline(t);
    if (/^(who (is|was|were|are)|what (is|was|does|did) (the )?(bible|scripture|book|verse|prophet))\b/.test(t)) lines[0] = 'I don’t find that in the Bible, and I won’t invent an answer for you.';
    return respond(lines.map(say), { actions: [{ id: 'psalm', label: 'Read me a psalm' }, act.story, act.look], open: true });
  }

  // ---------------------------------------------------------------- taps

  async function actOn(id) {
    const [verb, ...rest] = id.split(':');
    const arg = rest.join(':');
    switch (verb) {
      case 'lesson': return startLesson(arg);
      case 'lessons': control.showLessons(); return null;
      case 'looking': return lookingAt();
      case 'here': return whereAmI();
      case 'story': return tellStory();
      case 'quiz': return askRecall();
      case 'more': return morePassage();
      case 'show': city.turnTo(run?.look || {}); return null;
      case 'rest': return turn([say('Take all the time you want. I’ll be right here.')], { open: true, tone: 'rest' });
      case 'leave': {
        const l = run?.l;
        run = null; quiz = null; pending = null;
        return turn([say(l ? 'We can stop here. I’ll keep our place.' : 'All right. We can just walk.')], { actions: [...(l ? [act.lesson(l, 'Pick it up again')] : []), act.look], open: true });
      }
      case 'go': {
        const m = city.findKey(arg);
        if (!m) return whereAmI();
        city.travelTo(m);
        const l = lessonFor(m.key);
        if (run) return back([say(`Here is ${m.name}.`)]);
        return turn([say(`Come with me. ${m.kind === 'sister' ? `We’ll fly out to ${m.name}.` : `Here is ${m.name}.`}${l && !learner.isDone(l.id) ? ` ${l.promise}` : ' What do you notice first?'}`)], { actions: [...(l && !learner.isDone(l.id) ? [act.lesson(l)] : []), { id: `about:${m.key}`, label: 'Tell me about it' }], open: true });
      }
      case 'about': { const d = await describe(city.findKey(arg)); return respond(d.parts, { actions: d.actions.slice(0, 3), open: true }); }
      case 'away': control.hide(); return null;
      case 'land': city.land(); return respond([say('And down again.')], { actions: [act.look], open: true });
      case 'open': city.openChapter(arg); return null;
      case 'door': city.openDoor(arg); return null;
      case 'psalm': return respond([say('Here is one I come back to.'), await read(['psalms-23:1-4', 'psalms-121:1-4', 'psalms-46:1-5'][lineAt++ % 3])], { actions: [{ id: 'psalm', label: 'Another psalm' }, act.look], open: true });
      case 'comfort': return turn([await read('psalms-34:18'), say('I’m still here. Please let a real person be here too.')], { actions: [{ id: 'comfort2', label: 'One more' }], open: true, tone: 'gentle' });
      case 'comfort2': return turn([await read('psalms-139:11-12')], { open: true, tone: 'gentle' });
      case 'keep': {
        journal.add(pending.chapterId, pending.ask, pending.text);
        pending = null;
        return continueLesson([say('It’s in your journal, under that chapter.')]);
      }
      case 'nokeep': pending = null; return continueLesson([say('Of course.')]);
      case 'hint': {
        if (pending?.type !== 'choose') return pending?.type === 'recall' ? actOn('giveup') : null;
        return turn([say(L(pending.s.hint)), say(L(pending.s.ask))], { choices: pending.opts.map((o) => o.x), ruledOut: [...pending.out], open: true, tone: 'gentle' });
      }
      case 'giveup': return answerRecall(-1);
      case 'pass': {
        const p = pending;
        pending = null;
        if (p?.type === 'notice') return continueLesson([say(p.s.pass || p.s.other)]);
        return continueLesson(p?.type === 'reflect' ? [say('That’s fine. Some answers are better kept.')] : []);
      }
      case 'on':
        if (run && ['choose', 'notice', 'reflect'].includes(pending?.type)) return back([]);
        pending = null;
        return run ? continueLesson() : greet();
      default: return null;
    }
  }

  async function pick(i) {
    if (pending?.type === 'level') return setLevel(i);
    if (pending?.type === 'recall') return answerRecall(i);
    if (pending?.type === 'choose') return answerChoice(i);
    return null;
  }

  return {
    /** A new conversation. Her lessons and what she knows of the learner stay. */
    reset() { run = null; quiz = null; pending = null; lastTurn = null; offered = null; },
    greet,
    hear: converse,
    pick,
    act: actOn,
    startLesson,
    describeHere: whereAmI,
    levelNames: LEVELS,
    lesson: () => (run ? { id: run.l.id, title: run.l.title, index: LESSONS.indexOf(run.l), step: run.i, of: run.steps.length } : null),
    expecting: () => pending?.type || null,
    /** One quiet line for the whisper beside her pearl when the learner reaches a new place. */
    whisper(here) {
      const l = lessonFor(here.key);
      if (l && !learner.isDone(l.id)) return { text: l.promise, id: `lesson:${l.id}` };
      const m = here.key.match(/^pgate_(\d+)$/);
      if (m) return { text: `The Gate of ${GATES[m[1] - 1].tribe}. ${GATES[m[1] - 1].note.split('. ')[0].replace(/\.$/, '')}.`, id: 'here' };
      if (/door_door_|in_d_/.test(here.key)) return { text: `${here.name}. Shall I read you what it’s built around?`, id: 'here' };
      if (PLACES[here.key]) return { text: PLACES[here.key].note.split('. ')[0].replace(/\.$/, '') + '.', id: 'here' };
      return null;
    },
  };
}
