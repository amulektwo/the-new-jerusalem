// ============================================================================
// ARIEL APPROVED ANSWER & CHAPTER NARRATION SLOTS
//   - 30 Jason-sealed Q&A slots (Tree of Life first) + 5 curated chapter
//     narration slot records.
//   - Content slots ONLY: zero invented sacred answers. Every unsealed slot
//     has sealedAnswerText = null and renders a graceful in-world boundary
//     without any internal developer or placeholder labels.
//   - 66-book Protestant Bible scope only.
// ============================================================================

export const ARIEL_SLOTS_VERSION = 'ariel-answer-slots-v1-20261227';

export const ARIEL_UNSEALED_BOUNDARY =
  'I am holding this question for the keeper of this sanctuary to seal. Walk the city or open Scripture to read directly.';

export const ARIEL_OUT_OF_SCOPE_BOUNDARY =
  'That rests beyond what I hold here. You may walk the sanctuary or open Scripture to read directly.';

function makeSlot(order, id, question, keywords, category) {
  return Object.freeze({
    order,
    id,
    category,
    question,
    keywords: Object.freeze(keywords),
    sealedAnswerText: null, // Jason-sealed answer text slot
    jennyAudioUrl: null,    // Recorded Jenny (-8%) audio slot
    sourceRef: null,        // Verified Scripture / sealed source slot
    status: 'awaiting_seal',
  });
}

export const ARIEL_APPROVED_ANSWER_SLOTS = Object.freeze([
  makeSlot(1,  'slot_01_tree_of_life',       'Where is the Tree of Life?',                                     ['tree of life', 'where is the tree', 'twelve fruits', 'healing of the nations', 'tree'], 'landmarks'),
  makeSlot(2,  'slot_02_river_of_life',      'Where does the River of Life flow?',                             ['river of life', 'pure river', 'water of life', 'crystal river', 'springhead'], 'landmarks'),
  makeSlot(3,  'slot_03_sea_of_glass',       'What is the Sea of Glass?',                                      ['sea of glass', 'glass sea', 'crystal sea', 'harbor', 'causeway'], 'landmarks'),
  makeSlot(4,  'slot_04_pearl_gates',        'Why is each gate made of a single pearl?',                       ['pearl gate', 'single pearl', 'twelve gates', 'gates of pearl'], 'gates'),
  makeSlot(5,  'slot_05_twelve_tribes',      'Which twelve tribes are written on the gates?',                  ['twelve tribes', 'names on the gates', 'tribe gates', 'tribes of israel'], 'gates'),
  makeSlot(6,  'slot_06_twelve_foundations', 'What are the twelve foundation stones of the wall?',             ['twelve foundations', 'foundation stones', 'precious stones', 'apostles'], 'foundations'),
  makeSlot(7,  'slot_07_street_of_gold',     'Why is the street of the city pure gold like transparent glass?',['street of gold', 'pure gold', 'transparent glass', 'golden street'], 'landmarks'),
  makeSlot(8,  'slot_08_no_night',           'Why is there no night in the city?',                             ['no night', 'night of no night', 'sun or moon', 'light of the city', 'lamb is the light'], 'light'),
  makeSlot(9,  'slot_09_throne_court',       'What stands at the Throne Court?',                               ['throne court', 'throne of god', 'throne of the lamb', 'crown terrace'], 'landmarks'),
  makeSlot(10, 'slot_10_temple_sanctuary',   'Why does Revelation say there is no temple therein?',            ['no temple', 'temple', 'sanctuary', 'lord god almighty and the lamb'], 'sanctuary'),
  makeSlot(11, 'slot_11_gates_never_shut',   'Why are the gates of the city never shut?',                      ['gates never shut', 'not be shut', 'open gates'], 'gates'),
  makeSlot(12, 'slot_12_city_dimensions',    'How large is the New Jerusalem in Scripture?',                   ['how large', 'dimensions', 'furlongs', 'length and the breadth', 'foursquare', 'cube'], 'architecture'),
  makeSlot(13, 'slot_13_wall_measure',       'How high is the wall of jasper?',                                ['wall of jasper', 'cubits', 'height of the wall', 'measure of the wall'], 'architecture'),
  makeSlot(14, 'slot_14_nations_walk',       'Who walks in the light of the city?',                            ['nations walk', 'kings of the earth', 'bring their glory', 'who enters'], 'people'),
  makeSlot(15, 'slot_15_book_of_life',       'What is the Lamb’s Book of Life?',                               ['book of life', 'written in the lamb', 'lambs book'], 'scripture'),
  makeSlot(16, 'slot_16_no_more_tears',      'What promise does God speak to those who dwell here?',           ['no more tears', 'wipe away all tears', 'no more death', 'no more sorrow', 'no more pain'], 'promise'),
  makeSlot(17, 'slot_17_behold_all_new',     'What does "Behold, I make all things new" mean?',                ['all things new', 'alpha and omega', 'beginning and the end', 'make all things new'], 'promise'),
  makeSlot(18, 'slot_18_twelve_apostles',    'Whose names are written on the twelve foundations?',             ['twelve apostles', 'names on the foundations', 'apostles of the lamb'], 'foundations'),
  makeSlot(19, 'slot_19_reuben_gate',        'What does the Gate of Reuben and the Library hold?',             ['reuben library', 'gate of reuben', 'genesis 1', 'first gate'], 'gates'),
  makeSlot(20, 'slot_20_jasper_light',       'Why is the city’s light compared to jasper clear as crystal?',   ['jasper clear as crystal', 'first foundation', 'jasper light'], 'foundations'),
  makeSlot(21, 'slot_21_chalcedony_harbor',  'What is special about Chalcedony Port and the tribe of Levi?',   ['chalcedony port', 'chalcedony harbor', 'tribe of levi'], 'cities'),
  makeSlot(22, 'slot_22_emerald_rainbow',    'Where does emerald appear around the throne in Revelation?',     ['emerald rainbow', 'emerald terrace', 'rainbow round about the throne'], 'foundations'),
  makeSlot(23, 'slot_23_leaves_healing',     'What are the leaves of the Tree of Life for?',                   ['leaves of the tree', 'healing', 'every month', 'manner of fruits'], 'landmarks'),
  makeSlot(24, 'slot_24_no_more_curse',      'What does "there shall be no more curse" mean?',                 ['no more curse', 'curse', 'see his face'], 'promise'),
  makeSlot(25, 'slot_25_bride_adorned',      'Why is the city called the Bride of the Lamb?',                  ['bride', 'adorned for her husband', 'holy city descending', 'coming down from god'], 'scripture'),
  makeSlot(26, 'slot_26_twelve_angels',      'Who keeps watch at the twelve gates?',                           ['twelve angels', 'angels at the gates', 'watch at the gates'], 'gates'),
  makeSlot(27, 'slot_27_living_water',       'Who may drink of the water of life freely?',                     ['water of life freely', 'athirst', 'come and drink', 'living water'], 'promise'),
  makeSlot(28, 'slot_28_read_scripture',     'How do I read the 66 books of the Bible in this sanctuary?',     ['read scripture', '66 books', 'bible reader', 'scripture vaults', 'how do i read'], 'navigation'),
  makeSlot(29, 'slot_29_walk_and_fly',       'How can I move, fly, or take a voyage through the city?',        ['how do i fly', 'how do i walk', 'voyages', 'atlas', 'compass', 'move around'], 'navigation'),
  makeSlot(30, 'slot_30_who_is_ariel',       'Who are you, Ariel, and how can you guide me here?',             ['who are you', 'who is ariel', 'what can you do', 'guide me'], 'guide'),
]);

export const ARIEL_CHAPTER_NARRATION_SLOTS = Object.freeze([
  Object.freeze({
    chapterId: 'voyage_chalcedony_emerald_glass',
    order: 1,
    title: 'Chalcedony → Emerald',
    sealedIntroText: null,
    jennyAudioUrl: null,
    sourceRef: null,
    status: 'awaiting_seal',
    stopSlots: Object.freeze([]),
  }),
  Object.freeze({
    chapterId: 'voyage_foundations_ring',
    order: 2,
    title: 'Foundations Ring',
    sealedIntroText: null,
    jennyAudioUrl: null,
    sourceRef: null,
    status: 'awaiting_seal',
    stopSlots: Object.freeze([]),
  }),
  Object.freeze({
    chapterId: 'voyage_ascent_to_tree',
    order: 3,
    title: 'Ascent to the Tree',
    sealedIntroText: null,
    jennyAudioUrl: null,
    sourceRef: null,
    status: 'awaiting_seal',
    stopSlots: Object.freeze([]),
  }),
  Object.freeze({
    chapterId: 'voyage_sea_of_glass_harbors',
    order: 4,
    title: 'Sea of Glass Harbors',
    sealedIntroText: null,
    jennyAudioUrl: null,
    sourceRef: null,
    status: 'awaiting_seal',
    stopSlots: Object.freeze([]),
  }),
  Object.freeze({
    chapterId: 'voyage_night_of_no_night',
    order: 5,
    title: 'Night of No Night',
    sealedIntroText: null,
    jennyAudioUrl: null,
    sourceRef: null,
    status: 'awaiting_seal',
    stopSlots: Object.freeze([]),
  }),
]);

export function matchApprovedAnswerSlot(rawQuestion) {
  const q = String(rawQuestion || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return null;
  let best = null;
  let bestScore = 0;
  for (const slot of ARIEL_APPROVED_ANSWER_SLOTS) {
    const sq = slot.question.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (q === sq) return slot;
    let score = 0;
    for (const kw of slot.keywords) {
      if (q.includes(kw)) score += Math.max(2, kw.split(' ').length * 2);
    }
    if (score > bestScore) {
      bestScore = score;
      best = slot;
    }
  }
  return bestScore >= 2 ? best : null;
}

export function getChapterNarrationSlot(chapterId) {
  return ARIEL_CHAPTER_NARRATION_SLOTS.find((c) => c.chapterId === chapterId) || null;
}
