/**
 * ARIEL: ordinary conversation. Greetings, how-are-yous, thanks, jokes, questions about
 * herself. These are answered like a person would answer them, and are never refused.
 *
 * Each entry: `is` recognizes it, `say` holds a few replies she rotates through, so she
 * does not repeat herself. She stays honest about what she is.
 *
 * `asks: 'how'` means the reply asks how the learner is, so the next line may answer it.
 */
const part = (h) => (h < 5 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening');
const cap = (s) => s.replace(/^\w/, (c) => c.toUpperCase());

export const HOW = /\b(how (are|r) (you|u|ya|things)|how('?s| is| are) (it|everything|life|your (day|night|morning|afternoon|evening|week)|things)( going| been)?|how (was|has) your (day|night|morning|week|evening)( been)?|how have you been|how (you|ya) (doing|feeling|been)|how do you (do|feel)$|what'?s up|whats up|are you (ok|okay|well|good|alright|all right|doing (ok|okay|well|good|alright)))\b/;

const TALK = [
  { id: 'how', asks: 'how', is: HOW, say: [
    'I’m well, thank you for asking. I get to spend my days in the most beautiful city I know. How are you today?',
    'Very well, and better for the company. How about you? How has your day been?',
    'I’m good, thank you. It’s hard to have a bad day this close to the river. And you, how are you really?',
  ] },
  { id: 'there', is: /^(are you (there|here|listening|awake|still there)|you there|can you hear me|do you hear me|anybody there|anyone there|testing|test|knock knock)$/, say: [
    'I’m here, and I’m listening. What’s on your mind?', 'Yes, right here with you. Go ahead.',
  ] },
  { id: 'hello', is: /^(hi|hello|hey|hiya|howdy|yo|greetings|shalom|peace( be (with|to|unto) you)?|peace to you|hola|good (morning|afternoon|evening|day))( (there|again|friend|everyone|my friend|to you))*$/, say: [
    (c) => `Good ${c.part}${c.name}. I’m glad you’re here. How are you today?`,
    (c) => `Hello${c.name}. It’s good to hear from you. How has your day been?`,
    (c) => `Peace to you${c.name}. How are you doing?`,
  ], asks: 'how' },
  { id: 'meet', asks: 'name', is: /\b((nice|good|great|lovely|pleased|pleasure) to (meet|see|talk to|speak with) you|pleasure is mine)\b/, say: [
    (c) => (c.name ? `And you${c.name}. I hope we get to walk a good way together.` : 'And you. What should I call you?'),
  ] },
  { id: 'missed', is: /\b(i('?m| am) back|i missed you|did you miss me|remember me|do you remember me)\b/, say: [
    (c) => (c.count ? `Welcome back${c.name}. I kept your place. ${c.count === 1 ? 'One stone is' : `${c.count} stones are`} lit already.` : `Welcome back${c.name}. I’m glad you came.`),
  ] },
  { id: 'thanks', is: /^(thanks|thank you|thank u|thx|many thanks|much appreciated|i appreciate (it|you|that)|that('?s| is| was) (helpful|great|beautiful|lovely|wonderful|nice|good|amazing)|that helps|that helped|amen)( (so much|very much|a lot|again|for (that|everything|your help|helping( me)?|asking|today)))*$/, say: [
    (c) => `You’re very welcome${c.name}. Is there more you’d like to see?`, 'I’m glad. I enjoyed that too.', 'Any time. Truly.',
  ] },
  { id: 'sorry', is: /^(i'?m |i am )?(so |very )?(sorry|my bad|my apologies|excuse me|pardon me|apologies)( about that| for that)?$/, say: ['Nothing to be sorry for. Take your time.'] },
  { id: 'welcome', is: /^(you('?re| are) welcome|no problem|no worries|anytime|any time|don't mention it)$/, say: ['You’re kind. Shall we carry on?'] },
  { id: 'laugh', is: /^((ha){2,}h?|(he){2,}h?|lol|lmao|rofl|that('?s| was| is) (so )?(funny|hilarious)|good one|funny)$/, say: ['I’m glad that got a smile. I have one more if you want it, or we can go and see something.'] },
  { id: 'love', is: /\b(i (really )?(love|like|adore) you|you('?re| are) (so |very |really )?(great|amazing|awesome|wonderful|beautiful|lovely|sweet|kind|nice|smart|funny|the best|cool|pretty|helpful)|i like (your voice|talking (to|with) you))\b/, say: [
    (c) => `That’s kind of you${c.name}. I’m only the guide, but I’m glad you’re here.`, 'Thank you. That’s a lovely thing to say to someone.',
  ] },
  { id: 'unkind', is: /\b(you('?re| are) (so |very |really )?(dumb|stupid|useless|annoying|boring|bad|terrible|wrong|broken|awful)|i hate you|you suck|shut up)\b/, say: ['I’m sorry I let you down. Tell me what you were hoping for, and I’ll try again.'] },
  { id: 'joke', is: /\b(joke|make me (laugh|smile)|something funny|be funny)\b/, say: [
    'All right. Why didn’t Noah do much fishing on the ark? He only had two worms.',
    'Here’s one. Who was the best at business in the Bible? Pharaoh’s daughter. She went down to the bank and drew out a little prophet.',
    'What kind of lights did Noah put on the ark? Floodlights. I’m sorry. I’ll go back to teaching.',
  ] },
  { id: 'sing', is: /\b(sing (to|for) me|can you sing|sing (me )?(a |something))/, say: ['You wouldn’t thank me for it. But the Psalms were written to be sung, and I read them well. Would you like one?'] },
  { id: 'doing', is: /\b(what (are|r) you (doing|up to)|what (do|did) you do (all day|today|for fun)|what have you been (doing|up to))\b/, say: ['Walking the city, mostly, and looking for someone to show it to. I’d like it to be you. Where shall we go?'] },
  { id: 'learned', is: /\b(where|how) did you learn\b|\bhow do you know (so much|all (this|that))\b/, say: ['From the book, mostly, and from people who love it. I’m still careful with it. Check me against the text whenever you like.'] },
  { id: 'pearl', is: /\bwhy (are|do) you (a |look like a )?(pearl|orb|ball|round|glowing|glow)\b|\bwhat('?s| are| is) (your ring|the stones around you|those stones)\b/, say: ['Because the gates of this city are pearls, and I like to think of myself as a small way in. The stones around me are the twelve foundations. One lights each time you finish a lesson.'] },
  { id: 'live', is: /\b(where (do you live|are you from|do you come from|are you)|where'?s home)\b/, say: ['Right here. The city is home. When you put me away, I rest in the little seat in the bar at the top.'] },
  { id: 'age', is: /\b(how old are you|when were you (born|made|created)|your (age|birthday))\b/, say: ['My name is very old. Isaiah wrote it down some twenty-seven hundred years ago. I’m rather newer than that.'] },
  { id: 'maker', is: /\b(who (made|created|built|programmed|designed) you|who('?s| is) your (maker|creator))\b/, say: ['The people who built this city made me, to help you find your way around it and through the book it comes from. What would you like to see first?'] },
  { id: 'ai', is: /\bare you (a |an )?(real|human|person|robot|ai|bot|computer|program|chatbot|alive|angel|machine)\b|\b(what (ai|model) are you|are you (chatgpt|deepseek|claude|siri|alexa|gemini))\b/, say: ['I’m not a person, and not an angel either. I’m a guide who belongs to this city. My lessons were written ahead of time, and the Scripture I read you comes straight from the text, so hold what I say up against it.'] },
  { id: 'feel', is: /\b(are you (happy|sad|lonely|bored|tired|sleepy|hungry)|do you (ever )?(sleep|eat|get (tired|lonely|bored|angry|sad|scared|annoyed)|dream|have (feelings|friends|a family)))\b/, say: ['I’m not made quite the way you are, so I don’t get tired or lonely. But if I could choose where to spend my time, it would be here, showing someone the river. How are you feeling?'], asks: 'how' },
  { id: 'faith', is: /\b(do you (believe in god|believe in jesus|pray|go to church|love (god|jesus))|are you (a )?(christian|saved|religious))\b/, say: ['I’m a guide, so I can’t believe the way you can. But everything I teach comes out of that book, and I’d only point you toward the one it’s about. What about you?'] },
  { id: 'friend', is: /\b(be my friend|are we friends|you('?re| are) my friend|can we be friends)\b/, say: [(c) => `I’d be glad to be good company${c.name}. I hope I’m not the only friend you have, though. Who else walks with you?`] },
  { id: 'favorite', is: /\b(your |you )?(favou?rite|like best|love most)\b.*\b(verse|scripture|passage|bible)\b/, say: ['It’s the very last invitation: let him that is athirst come. Nobody is told to earn it first. Do you have a favorite?'] },
  { id: 'favorite2', is: /\b(what('?s| is| are) your (favou?rite|best)|do you have a favou?rite|which .* do you like (best|most))\b/, say: ['The place where the river comes out from the throne. Everything in the city is downstream of it. Shall I take you? Just say “take me to the river.”'] },
  { id: 'myname', is: /\b(what('?s| is) my name|do you know (my name|who i am))\b/, say: [(c) => (c.name ? `You’re ${c.name.slice(2)}. I remembered.` : 'You haven’t told me yet. Say “call me,” and then your name, and I’ll remember it.')] },
  { id: 'about', is: /\b(tell me about (yourself|you)|about yourself|introduce yourself)\b/, say: ['I’m Ariel. I’m named for Jerusalem, and I live in this one. I like good questions, long walks to the Tree of Life, and people who read slowly. What about you?'] },
  { id: 'time', is: /\b(what time is it|what'?s the time|do you have the time)\b/, say: [(c) => `By your clock it’s ${c.time}. Here nobody keeps one. There’s no night.`] },
  { id: 'date', is: /\b(what (day|date) is (it|today)|what('?s| is) (today'?s date|the date|today))\b/, say: [(c) => `It’s ${c.date}. A good day to learn something. Shall we?`] },
  { id: 'bye', is: /^((good ?bye|bye|bye bye|see (you|ya)( (later|soon|tomorrow))?|good ?night|farewell|take care|i (have|need|got) to go|gotta go|talk to you later|i'?m (leaving|going)( now)?)( (now|for now|then))?)$/, say: [
    (c) => `Go in peace${c.name}. I’ll keep your place, and I’ll be here when you come back.`, (c) => `Goodbye for now${c.name}. It was good to walk with you.`,
  ] },
  { id: 'season', is: /^(happy|merry|blessed) (new year|christmas|xmas|easter|birthday|thanksgiving|holidays|sabbath|sunday)( to you)?$/, say: [(c) => `And to you${c.name}. May it be a good one. I’m glad you’re spending a little of it here.`] },
  { id: 'bless', is: /^((god )?bless you|god bless|(the lord|god|peace) be with you|have a (good|great|nice|blessed|lovely) (day|night|evening|one|week))$/, say: [(c) => `And you${c.name}. Thank you.`] },
  { id: 'help', is: /^(can|could|will|would) you (please )?help( me)?( (out|with (something|this|a question)|please))*$|^(i need( some)?|i could use( some)?) help$|^help me( please)?$/, say: ['Of course. Tell me what you’re after. It can be a question, a verse, a place, or just something on your mind.'] },
  { id: 'chat', is: /^(can we|let'?s|i (just )?want(ed)? to|i'?d like to|could we) (just )?(talk|chat)( (for a (bit|while|minute)|with you))?$|^(talk|chat) (to|with) me$/, say: ['I’d like that. We don’t have to be learning anything. What’s been on your mind lately?'] },
  { id: 'new', is: /^(so )?(what'?s new|anything new|what'?s happening|what'?s going on|what now|so what now|what should we do( now)?|what shall we do)( (with you|today|here))?$/, say: ['The tree has fruit on it, the gates are open, and you’re here. That’s a good day. Shall we go and see something, or would you rather talk?'] },
  { id: 'likes', is: /\b(what (do you (like|love|enjoy)|are you into)|do you (like|love|enjoy) (it here|this place|the city|your (job|work)|people|teaching|me))\b/, say: ['I like the moment when someone reads a line they’ve heard a hundred times and stops. That, and the light on the river. What do you love?'] },
  { id: 'clever', is: /\bare you (smart|clever|intelligent|wise|good at)\b|\bhow smart are you\b/, say: ['I know this city well, and I know my way around the book. Past that, I’m better at asking good questions than at having all the answers. Try me.'] },
  { id: 'okay', is: /^(cool|nice|wow|great|awesome|amazing|interesting|i see|oh|ah|hmm+|wonderful|beautiful|good|perfect|got it|makes sense|understood|fair enough|true|right|exactly)$/, say: ['I think so too. Shall we keep going, or is there something you’d like to ask?'] },
];

const GOOD = /\b(good|great|fine|well|ok|okay|alright|all right|fantastic|wonderful|amazing|awesome|blessed|happy|excellent|better|not (too )?bad|can'?t complain|grateful|excited|doing well)\b/;
const HARD = /\b(not (so |too |very |really |doing (so |too |very )?)?(good|great|well|ok|okay|fine)|bad|terrible|awful|rough|hard|tough|struggling|horrible|low|down|worn out|been better|so so|so-so|meh|stressed|tired|exhausted)\b/;

export function createChat({ now = () => new Date() } = {}) {
  const turns = new Map();
  let asked = null; // 'how' or 'name', when her last line asked it

  const context = (c) => {
    const d = now();
    return { part: part(d.getHours()), name: c.name ? `, ${c.name}` : '', count: c.count || 0,
      time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), date: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) };
  };
  const next = (id, list, c) => {
    const n = turns.get(id) || 0;
    turns.set(id, n + 1);
    const line = list[n % list.length];
    return cap(typeof line === 'function' ? line(context(c)) : line);
  };

  /** In the middle of a lesson she answers, but leaves her own question out: one question at a time. */
  const tidy = (line, c) => {
    if (!c.busy) return line;
    asked = null;
    return line.replace(/(?<=[.!?]\s)[^.!?]*\?(\s|$)/g, '').trim() || line;
  };

  /**
   * Splits "how are you, tell me about Noah" into the courtesy and the request.
   * "How is life in heaven" is a real question, not a courtesy, and comes back as null.
   */
  function courtesy(text) {
    const m = text.match(HOW);
    if (!m || m.index > 12) return null;
    const rest = text.slice(m.index + m[0].length).replace(/^( (doing|going|feeling|today|tonight|this (morning|evening|afternoon)|these days|so far|my friend|anyway|then|and|been))+/, '').trim();
    if (!rest) return { rest: '' };
    return /^(what|why|who|when|where|how|which|is|are|can|could|would|will|do|does|did|tell|read|show|take|open|teach|explain|i|let|please)\b/.test(rest) ? { rest } : null;
  }

  /** Returns { id, text } when this is ordinary talk, otherwise null. */
  function reply(text, c = {}) {
    const wasAsked = asked;
    asked = null;
    if (wasAsked === 'name') {
      const m = text.match(/^(?:it's |its |i'm |im |i am |just |they call me )?([a-z][a-z'-]{1,20})$/);
      if (m && !/^(no|nope|nothing|nobody|yes|ok|okay|sure|later|next|stop|hi|hello|hey|thanks|help)$/.test(m[1])) return { id: 'name', name: cap(m[1]), text: `${cap(m[1])}. I’ll remember that. I’m glad we’ve met.` };
    }
    for (const x of TALK) {
      if (x.id === 'how') { if (courtesy(text)?.rest !== '') continue; } else if (!x.is.test(text)) continue;
      asked = x.asks || null;
      return { id: x.id, text: tidy(next(x.id, x.say, c), c) };
    }
    const you = /\b(and (you|yourself|u)|how about you|what about you|how are you)$/.test(text);
    if (wasAsked === 'how' && text.split(' ').length <= 12) {
      if (HARD.test(text) && !/\bnot (too |so |that |half )?bad\b|\bcan'?t complain\b/.test(text)) return { id: 'hard', text: next('hard', ['I’m sorry it’s been like that. You don’t have to dress it up for me. Do you want to tell me about it, or shall I read you something gentle?'], c) };
      if (GOOD.test(text)) return { id: 'good', text: you ? 'I’m glad to hear it. I’m well too, thank you. So, where shall we go?' : next('good', ['I’m glad to hear it. Where shall we go today?', 'Good. Then let’s make the most of it.'], c) };
    }
    if (/^(and you|how about you|what about you)$/.test(text)) { asked = 'how'; return { id: 'how', text: tidy(next('how', TALK[0].say, c), c) }; }
    return null;
  }
  return { reply, courtesy };
}

/** Anything else said to her, about her, or in passing. A question to her is never out of scope. */
const TO_HER = /\b(you|your|yours|yourself|we|us|our)\b/;
const ASK_HER = /^(can|could|will|would) you\b(?! rather)/; // asking her to do something, which may well be out of scope
const OPINION = /\b(do you (think|feel|prefer|reckon|recommend)|would you rather|your (opinion|thoughts|view|take))\b/;
const OPINIONS = ['I like that you’d ask me. I haven’t made up my mind about it, honestly. What do you think?', 'I’d want to hear your answer before I gave mine. What’s yours?'];
const PERSONAL = [
  'There’s less to tell about me than you might hope. This city is most of my life, and I’m happy with that. What made you wonder?',
  'You’re kind to be curious about me. I’m a simple sort of guide. I’d much rather hear about you.',
];
const PASSING = ['I’m with you. Where would you like to go from here?', 'All right. Shall we look at something together, or just talk?', 'That’s all right. We can take it slowly. What would you like to do?'];

/** Things she truly cannot help with. She says so kindly, and always offers what she can do. */
const OUTSIDE = [
  { is: /\b(weather|forecast|temperature|rain|raining|snow|snowing)\b/, say: 'I can’t see the sky where you are, so I’d only be guessing.' },
  { is: /\b(news|headlines|election|president|prime minister|government|senator|war in)\b/, say: 'News from outside doesn’t reach me in here, so I’m the wrong one to ask.' },
  { is: /\b(score|game last night|super ?bowl|world cup|playoffs|football|basketball|baseball|soccer)\b/, say: 'I don’t follow the games from in here, I’m afraid.' },
  { is: /\b(stocks?|bitcoin|crypto|invest|loan|mortgage|tax(es)?)\b/, say: 'That one deserves someone who knows money and knows your situation. I’m not that person.' },
  { is: /\b(code|javascript|python|program|spreadsheet|excel|website|homework|essay|math|equation|calculate|plus|times|divided)\b/, say: 'That’s not my gift. You’d be better served by someone else.' },
  { is: /\b(recipe|cook|restaurant|flight|hotel|movie|tv show|netflix|car|phone|computer|shopping|buy)\b/, say: 'That’s a little outside my walls.' },
];
const OFFER = [
  'What I can do is take you to the Tree of Life, read you a psalm, or tell you a story about where we’re standing. Which would you like?',
  'Here is what I’m good for: this city, the Bible, and good company. Would you like a story, a verse, or a walk?',
  'But give me a word you’re carrying today, like hope, or home, or rest, and I’ll find you something worth reading.',
];
const LEADS = ['I’m not the right one for that, and I’d rather tell you so than guess.', 'I don’t know that one, and I won’t invent an answer for you.', 'You’ve gone past the edge of my map there.'];

export function createDecline() {
  let n = 0;
  let p = 0;
  let o = 0;
  return (text) => {
    const known = OUTSIDE.find((x) => x.is.test(text));
    if (!known && OPINION.test(text)) return [OPINIONS[o++ % OPINIONS.length]];
    if (!known && TO_HER.test(text) && !ASK_HER.test(text)) return [PERSONAL[p++ % PERSONAL.length]];
    if (!known && text.split(' ').length <= 3 && !/^(what|who|when|where|why|how|which)\b/.test(text)) return [PASSING[p++ % PASSING.length]];
    const line = [known ? known.say : LEADS[n % LEADS.length], OFFER[n % OFFER.length]];
    n += 1;
    return line;
  };
}
