/**
 * ARIEL: sample answers, written by hand. They show how a finished answer reads: the answer
 * first, Scripture stated plainly, distinctions kept, titles gathered, one reading labeled
 * as a reading, and a humble close. Nothing here is searched for or generated.
 *
 * No Scripture is stored as fact. Every quotation names its verse, and verify.js compares it
 * with the KJV before anyone sees it.
 *
 *   [[ref]]           cites a verse
 *   [[ref|words]]     quotes those exact words from it
 *   **bold**  _word_  emphasis
 */
const GS = 'guide-swift';
const GD = 'guide-deep';
const SS = 'scholar-swift';
const SD = 'scholar-deep';
const ALL = [GS, GD, SS, SD];
const DEEP = [GD, SD];
const SCHOLAR = [SS, SD];

export const MODES = { voice: ['guide', 'scholar'], pace: ['swift', 'deep'] };

export const SAMPLES = [
  {
    id: 'gates', title: 'The twelve gates', ask: 'What does Revelation say about the twelve gates?',
    is: /\b(twelve|12) (pearl(y)? )?gates\b|\bgates of (pearl|the city)\b|\brevelation\b.*\bgates\b/,
    parts: [
      { in: ALL, p: 'The **twelve gates** are twelve pearls, named for the tribes of Israel, and by day they are never shut.[[revelation-21:25]]' },
      { in: ALL, p: 'Scripture says it plainly:' },
      { in: ALL, quote: 'revelation-21:12' },
      { in: ALL, p: 'And [[revelation-21:21|every several gate was of one pearl]].' },
      { in: [GS], p: 'Would you like to walk up to one of them?' },
      { in: SCHOLAR, h: 'Two sets of names' },
      { in: SCHOLAR, p: 'The gates carry the twelve tribes. The foundations carry [[revelation-21:14|the names of the twelve apostles of the Lamb]]. John sets them side by side and keeps them distinct.' },
      { in: SCHOLAR, h: 'Where the titles meet' },
      { in: SCHOLAR, li: ['Named by tribe, as Ezekiel saw them[[ezekiel-48:31]]', '[[isaiah-60:11|open continually]]', '[[psalms-118:20|This gate of the LORD]]'] },
      { in: [SD], h: 'A word note' },
      { in: [SD], note: true, p: 'John’s Greek word is _pylon_, a great gateway. [[matthew-7:13|the strait gate]] is a smaller word, _pyle_.' },
      { in: DEEP, h: 'Why they stand open' },
      { in: DEEP, p: 'John gives the reason: [[revelation-21:25|for there shall be no night there]]. Those who do his commandments [[revelation-22:14|may enter in through the gates into the city]].' },
      { in: DEEP, p: '**One reading:** a single pearl for each gate may point to one costly way in. The text does not say so outright.' },
      { in: DEEP, p: 'What this means for your own life is not mine to give. Read the passages, and ask the Lord.' },
    ],
  },
  {
    id: 'tree', title: 'The Tree of Life passages', ask: 'Show me the Tree of Life passages.',
    is: /\btree of life\b.*\b(passages?|verses?|scriptures?|bible|say|mean)\b|\b(passages?|verses?|scriptures?)\b.*\btree of life\b|^(what|tell me about|explain)\b.*\btree of life\b/,
    parts: [
      { in: ALL, p: 'The **tree of life** stands at both ends of the Bible: in the garden at the beginning,[[genesis-2:9]] and beside the river at the end.[[revelation-22:2]]' },
      { in: ALL, p: 'John saw it like this:' },
      { in: ALL, quote: 'revelation-22:2' },
      { in: ALL, p: 'The way to it was once guarded.[[genesis-3:24]] Now there is a promise: [[revelation-2:7|To him that overcometh will I give to eat of the tree of life]].' },
      { in: [GS], p: 'I can take you to the tree, if you like. What would you want healed first?' },
      { in: SCHOLAR, h: 'Two trees, not one' },
      { in: SCHOLAR, p: 'Genesis names the tree of life and [[genesis-2:9|the tree of knowledge of good and evil]] and keeps them apart. The command not to eat was about the second.[[genesis-2:17]]' },
      { in: SCHOLAR, h: 'Where the picture returns' },
      { in: SCHOLAR, li: ['Of wisdom: [[proverbs-3:18|She is a tree of life to them that lay hold upon her]]', 'Beside Ezekiel’s river: [[ezekiel-47:12|the leaf thereof for medicine]]', 'In John’s city: [[revelation-22:2|for the healing of the nations]]'] },
      { in: [SD], h: 'A word note' },
      { in: [SD], note: true, p: 'John’s Greek word here is _xylon_, which also means wood. Peter uses the same word for the cross: [[1-peter-2:24|his own body on the tree]].' },
      { in: DEEP, h: 'Why the way was closed, and how it opens' },
      { in: DEEP, p: 'It was closed [[genesis-3:22|lest he put forth his hand, and take also of the tree of life, and eat, and live for ever]]. It opens with a blessing, for those who [[revelation-22:14|may have right to the tree of life]].' },
      { in: DEEP, p: '**One reading:** the tree that was guarded and the tree that heals are the same tree. John does not say so outright.' },
      { in: DEEP, p: 'What needs healing in you is not mine to name. Sit with the passages, and ask the Lord.' },
    ],
  },
  {
    id: 'temple', title: 'Why there is no temple', ask: 'Why is there no temple in the city?',
    is: /\bno temple\b|\bwhy\b.*\b(isn'?t|is not|not|without)\b.*\btemple\b|\btemple\b.*\b(missing|absent)\b/,
    parts: [
      { in: ALL, p: 'John saw **no temple** in the city, because God himself is its temple.' },
      { in: ALL, quote: 'revelation-21:22' },
      { in: ALL, p: 'A temple is where God is met. In this city, [[revelation-21:3|the tabernacle of God is with men, and he will dwell with them]].' },
      { in: [GS], p: 'Where have you felt closest to God?' },
      { in: SCHOLAR, h: 'Two things the text holds' },
      { in: SCHOLAR, p: 'Earlier, John hears of a great multitude who [[revelation-7:15|serve him day and night in his temple]]. Here he sees none in the city. He writes both, and I won’t smooth one into the other.' },
      { in: SCHOLAR, h: 'Where the thread runs' },
      { in: SCHOLAR, li: ['Solomon, at the house he built: [[1-kings-8:27|the heaven and heaven of heavens cannot contain thee]]', 'Jesus [[john-2:21|spake of the temple of his body]]', 'Paul, to a church: [[1-corinthians-3:16|ye are the temple of God]]'] },
      { in: [SD], h: 'A word note' },
      { in: [SD], note: true, p: 'John’s Greek word is _naos_, the inner house where God dwells. The wider courts, where the moneychangers sat, are _hieron_.[[matthew-21:12]]' },
      { in: DEEP, h: 'Why none is needed' },
      { in: DEEP, p: 'Hebrews calls the old rooms [[hebrews-9:24|holy places made with hands, which are the figures of the true]]. In the city, what they pointed to is present, and [[revelation-21:23|the glory of God did lighten it]].' },
      { in: DEEP, p: '**One reading:** the whole city has become the holy place. [[revelation-21:16|The length and the breadth and the height of it are equal]], as they were in the inmost room of Solomon’s temple.[[1-kings-6:20]] John does not draw that line himself.' },
      { in: DEEP, p: 'How God meets you is not mine to say. Read the passages, and ask him.' },
    ],
  },
  {
    id: 'sapphire', title: 'The sapphire pavement', ask: 'What is the sapphire pavement?',
    is: /\bsapphire (pavement|stone|floor)\b|\bpaved work\b/,
    parts: [
      { in: ALL, p: 'The **sapphire pavement** is what the elders of Israel saw under the feet of God on the mountain.' },
      { in: ALL, quote: 'exodus-24:10' },
      { in: ALL, p: 'Ezekiel saw the same stone overhead: [[ezekiel-1:26|the likeness of a throne, as the appearance of a sapphire stone]].' },
      { in: [GS], p: 'Would you like to see the hall this city built around that verse?' },
      { in: SCHOLAR, h: 'Under his feet, and over their heads' },
      { in: SCHOLAR, p: 'The elders look at a pavement. Ezekiel looks up at a throne. The stone is the same and the place is not. Each writer is careful to say [[exodus-24:10|as it were]] or [[ezekiel-1:26|the likeness]].' },
      { in: SCHOLAR, h: 'Where the stone returns' },
      { in: SCHOLAR, li: ['On the high priest’s breastplate, in the second row[[exodus-28:18]]', 'In a promise to a troubled city: [[isaiah-54:11|lay thy foundations with sapphires]]', 'Under John’s city: [[revelation-21:19|the second, sapphire]]'] },
      { in: [SD], h: 'A word note' },
      { in: [SD], note: true, p: 'The Hebrew word is _sappir_, in Exodus and Ezekiel alike.[[ezekiel-10:1]] Many scholars think it was lapis lazuli, a deep blue stone flecked with gold.' },
      { in: DEEP, h: 'Why they were allowed to look' },
      { in: DEEP, p: 'The covenant had just been sealed.[[exodus-24:8]] On the elders [[exodus-24:11|he laid not his hand]]. John also writes, [[john-1:18|No man hath seen God at any time]]. Both stand in the text.' },
      { in: DEEP, p: '**One reading:** the blue under his feet is the sky itself, since the verse compares it to [[exodus-24:10|the body of heaven in his clearness]]. It is offered as a likeness.' },
      { in: DEEP, p: 'What you would see there is not mine to tell. Read the passage slowly, and ask the Lord.' },
    ],
  },
];

/** The sample a question is asking for, or null. */
export const findSample = (text) => {
  const t = String(text).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  return SAMPLES.find((s) => s.is.test(t)) || null;
};

/** The parts of a sample that belong to the chosen mode. */
export const buildSample = (sample, voice, pace) => sample.parts.filter((x) => x.in.includes(`${voice}-${pace}`)).map(({ in: _, ...part }) => part);

/** Where a verse can be visited. Gates, halls and lessons add their own verses to this. */
export const VERSE_PLACES = {
  'revelation-4:6': 'causeway', 'revelation-7:15': 'throne_court', 'ezekiel-1:26': 'throne_court',
  'revelation-21:12': 'pgate_1', 'revelation-21:21': 'pgate_1', 'ezekiel-48:31': 'pgate_1',
  'revelation-21:14': 'pgate_2', 'revelation-21:19': 'pgate_2', 'revelation-21:25': 'pgate_7',
  'revelation-21:22': 'crown_terrace', 'revelation-22:2': 'tree_life', 'revelation-22:14': 'tree_life', 'revelation-2:7': 'tree_life',
  'ezekiel-47:12': 'river', 'exodus-24:10': 'court_1', 'exodus-24:11': 'court_1',
};
