/**
 * ARIEL: Route A Tier A1 pre-rendered Muse Aria (avocado_v2:MAI_01) exact-match clip index.
 * Lazy-loaded on demand: zero audio bytes fetched at page load.
 * Dynamic/unmatched lines stay text-only; browser speechSynthesis is never used.
 */
export const ARIA_VOICE_ID = "avocado_v2:MAI_01";
export const ARIA_VOICE_LABEL = 'Voice: Aria (warm)';
export const ARIA_CLIP_BASE = 'assets/audio/ariel-aria/';
export const ARIA_CLIP_COUNT = 130;
export const ARIA_SAMPLE_TEXT = 'Peace to you. This is how I sound.';
export const ARIA_GREETING_TEXT = 'Peace to you. I\u2019m Ariel, and I teach in this city. My name is an old name for Jerusalem itself.';

export function normalizeClipText(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

const ASCII_QUOTES = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');

const RAW_ENTRIES = [
  [
    "Peace to you. I’m Ariel, and I teach in this city. My name is an old name for Jerusalem itself.",
    "a1-greet-01"
  ],
  [
    "I can walk with you, one place at a time, and we’ll read what John saw. How well do you know the Bible?",
    "a1-greet-02"
  ],
  [
    "Peace to you. This is how I sound.",
    "a1-sample-01"
  ],
  [
    "Reuben was Jacob’s firstborn. He was the brother who tried to get Joseph out of the pit.",
    "a1-gate-01-reuben"
  ],
  [
    "Simeon’s name sounds like the Hebrew word for hearing. His mother Leah named him because the Lord had heard her.",
    "a1-gate-02-simeon"
  ],
  [
    "Levi’s family became the priests and singers of Israel. Moses and Aaron came from this tribe.",
    "a1-gate-03-levi"
  ],
  [
    "Judah is the tribe of King David, and later of Jesus. John calls him the Lion of the tribe of Juda.",
    "a1-gate-04-judah"
  ],
  [
    "Dan means judge. Samson came from this tribe.",
    "a1-gate-05-dan"
  ],
  [
    "Naphtali’s land was up in Galilee, where Isaiah said a great light would be seen. It is where Jesus began to teach.",
    "a1-gate-06-naphtali"
  ],
  [
    "Gad’s people lived out on the edge, across the Jordan, and were known for holding the line.",
    "a1-gate-07-gad"
  ],
  [
    "Asher means happy. Anna, who welcomed the baby Jesus in the temple, came from this tribe.",
    "a1-gate-08-asher"
  ],
  [
    "The people of Issachar were remembered for understanding the times and knowing what to do.",
    "a1-gate-09-issachar"
  ],
  [
    "Zebulun was promised a harbor by the sea. Nazareth stood in his land.",
    "a1-gate-10-zebulun"
  ],
  [
    "Joseph was sold by his brothers and ended up saving them. He named what happened better than anyone.",
    "a1-gate-11-joseph"
  ],
  [
    "Benjamin was the youngest, and the one everyone protected. The apostle Paul was from this tribe.",
    "a1-gate-12-benjamin"
  ],
  [
    "Today’s jasper is cloudy, in reds, greens and browns, but John calls his “clear as crystal.”",
    "a1-stone-01"
  ],
  [
    "It is a deep blue. The ancient stone by that name may have been lapis lazuli, blue flecked with gold.",
    "a1-stone-02"
  ],
  [
    "It is a milky, softly glowing quartz, often a pale blue.",
    "a1-stone-03"
  ],
  [
    "It is green, the same green John saw in the rainbow around the throne.",
    "a1-stone-04"
  ],
  [
    "It is banded, layers of brown and white laid one over another.",
    "a1-stone-05"
  ],
  [
    "It is a warm, glowing stone, somewhere between orange and red.",
    "a1-stone-06"
  ],
  [
    "The name means golden stone. It is a yellow green, like sunlight through a leaf.",
    "a1-stone-07"
  ],
  [
    "It is the blue green of clear, shallow sea.",
    "a1-stone-08"
  ],
  [
    "It is golden, or in some ancient accounts a greenish gold.",
    "a1-stone-09"
  ],
  [
    "It is a fresh apple green.",
    "a1-stone-10"
  ],
  [
    "It is a glowing orange, though ancient writers sometimes meant a blue stone.",
    "a1-stone-11"
  ],
  [
    "It is violet, the last color in the row.",
    "a1-stone-12"
  ],
  [
    "This is the Reuben Library. Genesis and Exodus are kept here, ninety chapters, from the first light to the tent in the wilderness.",
    "a1-place-reuben_lib-note"
  ],
  [
    "Would you like to hear how it begins?",
    "a1-place-reuben_lib-q"
  ],
  [
    "This is the Sapphire Court of Watchers. A watchman stays awake so that other people can sleep.",
    "a1-place-court_1-note"
  ],
  [
    "Who has kept watch for you?",
    "a1-place-court_1-q"
  ],
  [
    "These are the Emerald Gardens of Healing. John says the leaves of the tree were for healing, and he says whose: the nations.",
    "a1-place-court_2-note"
  ],
  [
    "What would you want healed first?",
    "a1-place-court_2-q"
  ],
  [
    "This is the Beryl Terrace of Harpers. John sees people on the sea of glass, holding harps, who have come through something terrible.",
    "a1-place-court_3-note"
  ],
  [
    "What do you sing when something hard is finally finished?",
    "a1-place-court_3-q"
  ],
  [
    "This is the Topaz Library of Light. The psalm does not promise a floodlight. It promises a lamp for your feet.",
    "a1-place-court_4-note"
  ],
  [
    "What is the next step you can actually see?",
    "a1-place-court_4-q"
  ],
  [
    "This is the Hall of the Beatitudes. Jesus begins his longest sermon by blessing the people nobody envies.",
    "a1-place-court_5-note"
  ],
  [
    "Which of these surprises you most?",
    "a1-place-court_5-q"
  ],
  [
    "We are at the edge of the city, looking in. John says he saw it coming down. We do not climb to it. It comes to us.",
    "a1-place-holy_city-note"
  ],
  [
    "What do you notice first from out here?",
    "a1-place-holy_city-q"
  ],
  [
    "I’m so sorry. That is not your fault, and nothing in Scripture asks you to stay where you are being hurt. Please talk to someone who can help you today. In the United States the National Domestic Violence Hotline is 1-800-799-7233. If you are in danger now, call your emergency number.",
    "a1-careful-0"
  ],
  [
    "That is a heavy thing to be carrying, and I’m not the one who should tell you what to do. You deserve a real person for this: a counselor, or a pastor you trust. And if you are not safe, that comes first.",
    "a1-careful-1"
  ],
  [
    "People who love the Bible disagree about this, sometimes painfully, and I’m not the right one to settle it. I’d rather you talk it over with someone who knows you. I can tell you what comes before every argument.",
    "a1-careful-2"
  ],
  [
    "That one needs a professional, not me. Please ask someone who can look at your situation. I can keep you company while you work up to it.",
    "a1-careful-3"
  ],
  [
    "?s| is| are) (it|everything|life|your (day|night|morning|afternoon|evening|week)|things)( going| been)?|how (was|has) your (day|night|morning|week|evening)( been)?|how have you been|how (you|ya) (doing|feeling|been)|how do you (do|feel)$|what",
    "a1-chat-chat-1"
  ],
  [
    "I’m well, thank you for asking. I get to spend my days in the most beautiful city I know. How are you today?",
    "a1-chat-how-1"
  ],
  [
    "Very well, and better for the company. How about you? How has your day been?",
    "a1-chat-how-2"
  ],
  [
    "I’m good, thank you. It’s hard to have a bad day this close to the river. And you, how are you really?",
    "a1-chat-how-3"
  ],
  [
    "I’m here, and I’m listening. What’s on your mind?",
    "a1-chat-there-1"
  ],
  [
    "Yes, right here with you. Go ahead.",
    "a1-chat-there-2"
  ],
  [
    "And you. What should I call you?",
    "a1-chat-meet-1"
  ],
  [
    "I’m glad. I enjoyed that too.",
    "a1-chat-thanks-1"
  ],
  [
    "?m |i am )?(so |very )?(sorry|my bad|my apologies|excuse me|pardon me|apologies)( about that| for that)?$/, say: [",
    "a1-chat-sorry-1"
  ],
  [
    "?re| are) welcome|no problem|no worries|anytime|any time|don",
    "a1-chat-welcome-1"
  ],
  [
    "You’re kind. Shall we carry on?",
    "a1-chat-welcome-2"
  ],
  [
    "?s| was| is) (so )?(funny|hilarious)|good one|funny)$/, say: [",
    "a1-chat-laugh-1"
  ],
  [
    "Thank you. That’s a lovely thing to say to someone.",
    "a1-chat-love-1"
  ],
  [
    "?re| are) (so |very |really )?(dumb|stupid|useless|annoying|boring|bad|terrible|wrong|broken|awful)|i hate you|you suck|shut up)\\b/, say: [",
    "a1-chat-unkind-1"
  ],
  [
    "All right. Why didn’t Noah do much fishing on the ark? He only had two worms.",
    "a1-chat-joke-1"
  ],
  [
    "Here’s one. Who was the best at business in the Bible? Pharaoh’s daughter. She went down to the bank and drew out a little prophet.",
    "a1-chat-joke-2"
  ],
  [
    "What kind of lights did Noah put on the ark? Floodlights. I’m sorry. I’ll go back to teaching.",
    "a1-chat-joke-3"
  ],
  [
    "You wouldn’t thank me for it. But the Psalms were written to be sung, and I read them well. Would you like one?",
    "a1-chat-sing-1"
  ],
  [
    "Walking the city, mostly, and looking for someone to show it to. I’d like it to be you. Where shall we go?",
    "a1-chat-doing-1"
  ],
  [
    "From the book, mostly, and from people who love it. I’m still careful with it. Check me against the text whenever you like.",
    "a1-chat-learned-1"
  ],
  [
    "?s| are| is) (your ring|the stones around you|those stones)\\b/, say: [",
    "a1-chat-pearl-1"
  ],
  [
    "My name is very old. Isaiah wrote it down some twenty-seven hundred years ago. I’m rather newer than that.",
    "a1-chat-age-1"
  ],
  [
    "?s| is) your (maker|creator))\\b/, say: [",
    "a1-chat-maker-1"
  ],
  [
    "I’m not a person, and not an angel either. I’m a guide who belongs to this city. My lessons were written ahead of time, and the Scripture I read you comes straight from the text, so hold what I say up against it.",
    "a1-chat-ai-1"
  ],
  [
    "I’m not made quite the way you are, so I don’t get tired or lonely. But if I could choose where to spend my time, it would be here, showing someone the river. How are you feeling?",
    "a1-chat-feel-1"
  ],
  [
    "I’m a guide, so I can’t believe the way you can. But everything I teach comes out of that book, and I’d only point you toward the one it’s about. What about you?",
    "a1-chat-faith-1"
  ],
  [
    "It’s the very last invitation: let him that is athirst come. Nobody is told to earn it first. Do you have a favorite?",
    "a1-chat-favorite-1"
  ],
  [
    "?s| is| are) your (favou?rite|best)|do you have a favou?rite|which .* do you like (best|most))\\b/, say: [",
    "a1-chat-favorite2-1"
  ],
  [
    "I’m Ariel. I’m named for Jerusalem, and I live in this one. I like good questions, long walks to the Tree of Life, and people who read slowly. What about you?",
    "a1-chat-about-1"
  ],
  [
    "Of course. Tell me what you’re after. It can be a question, a verse, a place, or just something on your mind.",
    "a1-chat-help-1"
  ],
  [
    "?s|i (just )?want(ed)? to|i",
    "a1-chat-chat-2"
  ],
  [
    "I’d like that. We don’t have to be learning anything. What’s been on your mind lately?",
    "a1-chat-chat-3"
  ],
  [
    "?s new|anything new|what",
    "a1-chat-new-1"
  ],
  [
    "?s going on|what now|so what now|what should we do( now)?|what shall we do)( (with you|today|here))?$/, say: [",
    "a1-chat-new-2"
  ],
  [
    "I like the moment when someone reads a line they’ve heard a hundred times and stops. That, and the light on the river. What do you love?",
    "a1-chat-likes-1"
  ],
  [
    "I know this city well, and I know my way around the book. Past that, I’m better at asking good questions than at having all the answers. Try me.",
    "a1-chat-clever-1"
  ],
  [
    "I think so too. Shall we keep going, or is there something you’d like to ask?",
    "a1-chat-okay-1"
  ],
  [
    "I like that you’d ask me. I haven’t made up my mind about it, honestly. What do you think?",
    "a1-chat-how-4"
  ],
  [
    "I’d want to hear your answer before I gave mine. What’s yours?",
    "a1-chat-how-5"
  ],
  [
    "There’s less to tell about me than you might hope. This city is most of my life, and I’m happy with that. What made you wonder?",
    "a1-chat-how-6"
  ],
  [
    "You’re kind to be curious about me. I’m a simple sort of guide. I’d much rather hear about you.",
    "a1-chat-how-7"
  ],
  [
    "I’m with you. Where would you like to go from here?",
    "a1-chat-how-8"
  ],
  [
    "All right. Shall we look at something together, or just talk?",
    "a1-chat-how-9"
  ],
  [
    "That’s all right. We can take it slowly. What would you like to do?",
    "a1-chat-how-10"
  ],
  [
    "I can’t see the sky where you are, so I’d only be guessing.",
    "a1-chat-how-11"
  ],
  [
    "News from outside doesn’t reach me in here, so I’m the wrong one to ask.",
    "a1-chat-how-12"
  ],
  [
    "I don’t follow the games from in here, I’m afraid.",
    "a1-chat-how-13"
  ],
  [
    "That one deserves someone who knows money and knows your situation. I’m not that person.",
    "a1-chat-how-14"
  ],
  [
    "That’s not my gift. You’d be better served by someone else.",
    "a1-chat-how-15"
  ],
  [
    "That’s a little outside my walls.",
    "a1-chat-how-16"
  ],
  [
    "What I can do is take you to the Tree of Life, read you a psalm, or tell you a story about where we’re standing. Which would you like?",
    "a1-chat-how-17"
  ],
  [
    "Here is what I’m good for: this city, the Bible, and good company. Would you like a story, a verse, or a walk?",
    "a1-chat-how-18"
  ],
  [
    "But give me a word you’re carrying today, like hope, or home, or rest, and I’ll find you something worth reading.",
    "a1-chat-how-19"
  ],
  [
    "I’m not the right one for that, and I’d rather tell you so than guess.",
    "a1-chat-how-20"
  ],
  [
    "I don’t know that one, and I won’t invent an answer for you.",
    "a1-chat-how-21"
  ],
  [
    "You’ve gone past the edge of my map there.",
    "a1-chat-how-22"
  ],
  [
    "Come with me.",
    "a1-tutor-01"
  ],
  [
    "Good to come back to that one. Here is its line again.",
    "a1-tutor-02"
  ],
  [
    "You’re ready for a little more, so I’ll go deeper from here.",
    "a1-tutor-03"
  ],
  [
    "And tell me, how well do you know the Bible?",
    "a1-tutor-04"
  ],
  [
    "Shall I keep what you told me in your journal?",
    "a1-tutor-05"
  ],
  [
    "Let’s learn something first, and then I’ll have something to ask you.",
    "a1-tutor-06"
  ],
  [
    "Those are the ones I’d start with. You could sit with one of them for a while. Or ask me about something nearby.",
    "a1-tutor-07"
  ],
  [
    "I’m Ariel. Isaiah uses my name for Jerusalem, the city where David dwelt. I’m here to walk with you, read with you, and ask you good questions.",
    "a1-tutor-08"
  ],
  [
    "What brought you here today?",
    "a1-tutor-09"
  ],
  [
    "I’m really glad you told me. This matters more than any lesson, and you deserve a real person right now. I’m not one.",
    "a1-tutor-10"
  ],
  [
    "If you might act on this, please call your local emergency number. In the United States or Canada you can call or text 988 at any hour. Anywhere else, findahelpline.com lists free lines by country. If someone you trust is near, go to them now.",
    "a1-tutor-11"
  ],
  [
    "I’ll keep to writing. Turn my voice back on whenever you like.",
    "a1-tutor-12"
  ],
  [
    "Here I am. Can you hear me?",
    "a1-tutor-13"
  ],
  [
    "Of course. I’ll take my time. Is this better?",
    "a1-tutor-14"
  ],
  [
    "All right, a little quicker. How is this?",
    "a1-tutor-15"
  ],
  [
    "Let’s take it more simply, from the top.",
    "a1-tutor-16"
  ],
  [
    "I’ll keep things simpler. Which part lost you?",
    "a1-tutor-17"
  ],
  [
    "Good. I’ll bring in more of the connections from here on.",
    "a1-tutor-18"
  ],
  [
    "Up we go. From here you can see the whole city, foursquare, the way John was shown it.",
    "a1-tutor-19"
  ],
  [
    "Nobody can show you exactly. John kept reaching for “like”: like glass, like crystal, like jasper. This city is an artist’s attempt to take his words seriously. Where it goes past what he wrote, I’ll try to tell you.",
    "a1-tutor-20"
  ],
  [
    "I don’t have a lesson on that, so I won’t guess. But I looked, and this is the closest passage I found.",
    "a1-tutor-21"
  ],
  [
    "Is that near what you meant?",
    "a1-tutor-22"
  ],
  [
    "Take all the time you want. I’ll be right here.",
    "a1-tutor-23"
  ],
  [
    "And down again.",
    "a1-tutor-24"
  ],
  [
    "Here is one I come back to.",
    "a1-tutor-25"
  ],
  [
    "I’m still here. Please let a real person be here too.",
    "a1-tutor-26"
  ],
  [
    "It’s in your journal, under that chapter.",
    "a1-tutor-27"
  ],
  [
    "Of course.",
    "a1-tutor-28"
  ],
  [
    "That’s fine. Some answers are better kept.",
    "a1-tutor-29"
  ]
];

const BY_EXACT = new Map(RAW_ENTRIES);
const BY_ASCII = new Map(RAW_ENTRIES.map(([text, id]) => [ASCII_QUOTES(text), id]));

export function findAriaClip(text) {
  const key = normalizeClipText(text);
  if (!key) return null;
  const id = BY_EXACT.get(key) || BY_ASCII.get(ASCII_QUOTES(key)) || null;
  return id ? { id, url: ARIA_CLIP_BASE + id + '.mp3', text: key } : null;
}
