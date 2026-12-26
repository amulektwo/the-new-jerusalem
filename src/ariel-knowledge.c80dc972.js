// ============================================================================
// ARIEL KNOWLEDGE PACK & BRAIN STUB (NEON-ARIEL-GUIDE-20261226)
//   - Canonical 12 Sister Cities data generated strictly from the verified
//     12-city knowledge pack (00-INDEX.md, 01..12-*.md, ARIEL-BOUNDARY-SHEET.md).
//   - 66-book Protestant Bible (KJV verbatim / paraphrase-labeled) only.
//   - UNVERIFIED fields (numeric azimuth degrees for cities 2-12) are omitted
//     (null) and never invented.
//   - OpenRouter brain interface is a WIRING STUB ONLY: zero keys, zero
//     network calls, $0 spend. Unknown questions return verbatim:
//     "That is beyond what I hold."
// ============================================================================

export const ARIEL_KNOWLEDGE_VERSION = 'ariel-knowledge-12cities-v1';
export const ARIEL_UNKNOWN_REPLY = 'That is beyond what I hold.';

export const ARIEL_VERBATIM_SCRIPTURE = Object.freeze({
  REV_21_19_REF: 'Revelation 21:19 (KJV)',
  REV_21_19_BEFORE: 'And the foundations of the wall of the city were garnished with all manner of precious stones. The first foundation was jasper; the second, sapphire; ',
  REV_21_19_HIGHLIGHT: 'the third, a chalcedony;',
  REV_21_19_AFTER: ' the fourth, an emerald;',
  REV_21_19_FULL: 'And the foundations of the wall of the city were garnished with all manner of precious stones. The first foundation was jasper; the second, sapphire; the third, a chalcedony; the fourth, an emerald;',
});

export const ARIEL_VOICE_CONFIG = Object.freeze({
  primaryVoice: 'en-US-JennyNeural',
  pace: '-8%',
  spanishStubVoice: 'es-US-PalomaNeural',
  spanishStubNote: 'Spanish voice first-class stub only in this proof build.',
  chalcedonyAudioUrl: 'assets/audio/ariel-chalcedony-jenny.mp3',
  cityWideAudioUrl: 'assets/audio/ariel-jenny-greeting.mp3',
  cityWideGreeting: 'Peace be with you. I am Ariel, guide of this city. Walk with me, and I will show you the beauty prepared here.',
  renderRoute: 'Edge-TTS ($0 free route via Microsoft en-US-JennyNeural at -8% pace)',
});

export const ARIEL_KNOWLEDGE_MANIFEST = Object.freeze({
  version: ARIEL_KNOWLEDGE_VERSION,
  canon: '66-book Protestant Bible (KJV verbatim / paraphrase-labeled)',
  cityCount: 12,
  unverifiedOmittedFields: Object.freeze(['numeric_azimuth_degrees_cities_2_to_12']),
  sourceHashes: Object.freeze({
    '00-INDEX.md': 'ab381d5f65b0af45d6e6f1c96aa5974db0e56efcac5ee8e1670e2b99838b8c28',
    'ARIEL-BOUNDARY-SHEET.md': '76b2b259ec4b0a78a7af518e8b9e4c29ba8704830652c9fc930cf7b08c62de1d',
    '01-jasper-jasper-haven.md': '1ff9846fa60ddda8e5dc615450d21ab8c4754a9f5980ed478d1c7c770e8d42a9',
    '02-sapphire-sapphire-quay.md': '76c2b9287d37cc206be66802c19b134932c79c0878dc7bfd948626a8797af9c7',
    '03-chalcedony-chalcedony-port.md': 'f67c1a6b49b69fa8e18d90fd5b27808a5ff6e2d428fbc44617eafa9b168165fb',
    '04-emerald-emerald-terrace.md': '9cce8e0b44fcee275b774ba6e3b8cc9190192d44385f04731fad36872b992cce',
    '05-sardonyx-sardonyx-citadel.md': '62b0ef945bc8f97fd1cbf9f1fac4e8c22055419d53051ce12f02ba18b17d8315',
    '06-sardius-sardius-sanctuary.md': '0cbd31f8a4d573b21091144503f19c72879196deedf531c71d95318429d85125',
    '07-chrysolite-chrysolite-crown.md': '573ec97d48631ccd6052a29930299156879cfc0006ae54cd5b0842a92583e2ea',
    '08-beryl-beryl-harbor.md': '82aa67936e4ab65a01c5500aac451956097a7c9f7df42b2ba5dd85633c7b1b8f',
    '09-topaz-topaz-spire.md': 'c80d02a82980ec810b0421372e16730f9de71a02163cb91da348ca0c1f08c501',
    '10-chrysoprase-chrysoprase-gardens.md': '4b1389a964fee4202fe6086ac659198b0a55ac184754f293beeb5d08be980778',
    '11-jacinth-jacinth-promenade.md': '9cf6083514340af3a11fa5d7f16abe6353d03ddd7701af74062861d0b8581a11',
    '12-amethyst-amethyst-heights.md': '28bc4c1febfbafee5416d037cc2505343c840f6c47bba23fa43987f4da63459b',
  }),
});

export const ARIEL_SISTER_CITIES = Object.freeze([
  Object.freeze({
    order: 1,
    foundationLabel: '1st Foundation',
    slug: 'jasper-haven',
    name: 'Jasper Haven',
    tribe: 'Reuben',
    jewel: 'Jasper',
    shore: 'South Shore',
    azimuthVerified: '180° S',
    sourceFile: '01-jasper-jasper-haven.md',
    greeting: 'Peace to you at Jasper Haven, on the South Shore. You stand at the first foundation \u2014 jasper, clear as crystal \u2014 and the gate of Reuben, where the city\u2019s light begins.',
    story: 'Jasper Haven stands on the South Shore as the first foundation harbor, bearing the name of Reuben, the firstborn son of Jacob and Leah (Genesis 29:32). In Scripture, jasper is the stone tied to the radiance of God Himself and to the light of the holy city (Revelation 4:3; 21:11, 18\u201319, KJV). Though Jacob spoke plainly of Reuben\u2019s frailty (Genesis 49:3\u20134), Moses blessed him to live (Deuteronomy 33:6) and his tribe stands sealed in Revelation 7:5.',
    questions: Object.freeze([
      Object.freeze({
        id: 'jasper-q1',
        question: 'Why is jasper the very first foundation stone?',
        child: 'In the Bible, jasper is bright and clear like crystal, and it is used to describe the shining light of God\u2019s city (Revelation 21:11). Putting jasper first reminds us that everything in the city begins with God\u2019s light (Revelation 21:19).',
        scholar: 'Revelation 21:19 names jasper (iaspis) as the first foundation, echoing both the wall of jasper (Revelation 21:18) and the city\u2019s brilliance, \u201Clike a jasper stone, clear as crystal\u201D (Revelation 21:11, KJV). Earlier, Revelation 4:3 compares the appearance of the One seated on the throne to jasper and sardius. Starting the twelve foundations with jasper anchors the entire architectural vision in the glory of God rather than in the city itself.',
      }),
      Object.freeze({
        id: 'jasper-q2',
        question: 'Why does Reuben still have a place in the holy city after losing his birthright?',
        child: 'Reuben made serious mistakes and lost his special place as the oldest son (Genesis 49:3\u20134; 1 Chronicles 5:1). Even so, God did not erase his family \u2014 Moses blessed Reuben to live (Deuteronomy 33:6), and his tribe is still remembered among the twelve (Revelation 7:5).',
        scholar: 'Genesis 49:3\u20134 and 1 Chronicles 5:1 record plainly that Reuben forfeited his birthright because he defiled his father\u2019s bed (Genesis 35:22), and Scripture does not soften that judgment. Yet the biblical witness also preserves Moses\u2019s blessing in Deuteronomy 33:6 (\u201CLet Reuben live, and not die,\u201D KJV), Ezekiel\u2019s allocation of a gate to Reuben (Ezekiel 48:31), and Reuben\u2019s inclusion among the sealed in Revelation 7:5. The tension stands as written: consequences were real, and covenant remembrance endured.',
      }),
      Object.freeze({
        id: 'jasper-q3',
        question: 'Does the Bible say which exact gate belongs to Reuben\u2019s palace on a South Shore?',
        child: 'The Bible names the twelve tribes on the twelve gates (Revelation 21:12), and in Ezekiel\u2019s vision Reuben\u2019s gate is on the north side (Ezekiel 48:31). The South Shore harbor layout here is part of how this city model arranges the twelve sister cities, not a verse from the Bible.',
        scholar: 'Revelation 21:12\u201313 states that the city has twelve gates \u2014 three on the east, north, south, and west \u2014 inscribed with the names of the twelve tribes of Israel, but Revelation does not assign specific tribes to specific compass points. Ezekiel 48:31 places the gate of Reuben on the north side in Ezekiel\u2019s temple-city vision. Placing Jasper Haven on the South Shore (180\u00B0 S) is a spatial convention of this city\u2019s Atlas rather than a direct mandate of Revelation 21; beyond what Scripture specifies, I hold only what is written.',
      }),
    ]),
  }),

  Object.freeze({
    order: 2,
    foundationLabel: '2nd Foundation',
    slug: 'sapphire-quay',
    name: 'Sapphire Quay',
    tribe: 'Simeon',
    jewel: 'Sapphire',
    shore: 'South-Southwest Shore',
    azimuthVerified: null,
    sourceFile: '02-sapphire-sapphire-quay.md',
    greeting: 'Welcome to Sapphire Quay, on the South-Southwest Shore. Here rests the second foundation \u2014 sapphire, like the clear heaven beneath God\u2019s feet \u2014 and the remembrance of Simeon, whose name means the Lord has heard.',
    story: 'Sapphire Quay rests on the South-Southwest Shore at the second foundation, honoring the tribe of Simeon, second son of Jacob and Leah (Genesis 29:33). Sapphire recalls the paved work beneath the feet of the God of Israel on Sinai (Exodus 24:10, KJV), the throne-likeness in Ezekiel 1:26, Isaiah 54:11, and Revelation 21:19. Though Deuteronomy 33 does not name Simeon explicitly, Ezekiel 48:33 and Revelation 7:7 explicitly include Simeon.',
    questions: Object.freeze([
      Object.freeze({
        id: 'sapphire-q1',
        question: 'What does sapphire remind us of in the Bible?',
        child: 'In Exodus, when Moses and the elders looked up on the mountain, it looked as though there was a bright blue sapphire floor under God\u2019s feet, clear as the sky (Exodus 24:10). It reminds us that God\u2019s throne is above all things and full of peace.',
        scholar: 'The Hebrew sappir and Greek sappheiros (often understood by ancient mineralogists to include deep-blue lapis lazuli flecked with gold) appear in Exodus 24:10 as the heavenly pavement beneath God\u2019s feet, in Ezekiel 1:26 and 10:1 as the throne-likeness above the firmament, in Isaiah 54:11 as a covenant foundation stone, and in Revelation 21:19 as the second foundation of New Jerusalem.',
      }),
      Object.freeze({
        id: 'sapphire-q2',
        question: 'Why is Simeon missing from Moses\u2019s blessing in Deuteronomy 33?',
        child: 'The Bible does not tell us why Simeon is not named in Deuteronomy 33. Earlier, Jacob warned that Simeon\u2019s tribe would be scattered (Genesis 49:7), and later they lived inside Judah\u2019s land (Joshua 19:1), yet God still counted Simeon among the twelve tribes in Revelation 7:7.',
        scholar: 'Deuteronomy 33 omits Simeon by name, and the text gives no explicit reason for the omission. Many readers note Genesis 49:5\u20137 (Jacob\u2019s word that Simeon would be scattered) and Joshua 19:1\u20139 (Simeon\u2019s cities situated within Judah\u2019s allotment). Because Scripture itself does not state why Deuteronomy 33 passes over Simeon, I do not harmonize or guess beyond the text: the omission stands in Deuteronomy 33, while Ezekiel 48:33 and Revelation 7:7 explicitly include Simeon.',
      }),
      Object.freeze({
        id: 'sapphire-q3',
        question: 'What does Simeon\u2019s name mean?',
        child: 'Simeon\u2019s name comes from a Hebrew word meaning \u201Cheard,\u201D because his mother Leah thanked the Lord for hearing her when she was sad (Genesis 29:33).',
        scholar: 'In Genesis 29:33, Leah links the name Simeon (Shim\u2019on) directly to the Hebrew verb shama (\u201Cto hear\u201D), declaring that the Lord heard her affliction. That theme of a God who hears the unseen recurs throughout the Pentateuch and Psalms (Exodus 2:24; Psalm 34:17).',
      }),
    ]),
  }),

  Object.freeze({
    order: 3,
    foundationLabel: '3rd Foundation',
    slug: 'chalcedony-port',
    name: 'Chalcedony Port',
    tribe: 'Levi',
    jewel: 'Chalcedony',
    shore: 'Southwest Shore',
    azimuthVerified: null,
    sourceFile: '03-chalcedony-chalcedony-port.md',
    greeting: 'Welcome ashore at Chalcedony Port, on the Southwest Shore. Follow the golden path from this centered quay \u2014 you stand at the third foundation, chalcedony, and the house of Levi, whose inheritance is the Lord Himself.',
    story: 'Chalcedony Port welcomes travelers on the Southwest Shore with a centered quay and a golden path leading straight to its sanctuary court. It stands at the third foundation \u2014 \u201Cthe third, a chalcedony\u201D (Revelation 21:19, KJV) \u2014 and bears the name of Levi, third son of Jacob and Leah (Genesis 29:34). Chalcedony appears only once by name in the entire 66-book Bible: right here in Revelation 21:19. Appointed to guard the tabernacle, teach the law, and lead Israel in worship (Numbers 1:50; Deuteronomy 33:8\u201310), Levi received no tribal landmass in Canaan because \u201Cthe LORD is their inheritance\u201D (Deuteronomy 10:9, KJV; Joshua 13:33).',
    questions: Object.freeze([
      Object.freeze({
        id: 'chalcedony-q1',
        question: 'Where else in the Bible is chalcedony mentioned?',
        child: 'Nowhere else! Revelation 21:19 is the only verse in the whole Bible that names chalcedony. That makes this third foundation stone a quiet, rare jewel.',
        scholar: 'The Greek chalkedon occurs as a hapax legomenon in the New Testament and throughout the entire 66-book Bible, appearing solely in Revelation 21:19. Ancient naturalists used the term for a translucent, waxy quartz variety (often pale blue-white or banded). Because Scripture mentions it only once without further description, any symbolic meaning beyond its place in Revelation 21:19 is beyond what I hold.',
      }),
      Object.freeze({
        id: 'chalcedony-q2',
        question: 'Why didn\u2019t the tribe of Levi get a regular piece of land in Israel?',
        child: 'God gave Levi a special job caring for His house, teaching His word, and helping the people worship (Numbers 1:50; Deuteronomy 33:10). Instead of a big piece of land, God told them that He Himself was their inheritance (Deuteronomy 10:9).',
        scholar: 'Numbers 18:20, Deuteronomy 10:9, and Joshua 13:33 state explicitly that the Levites received no territorial portion like the other tribes because \u201Cthe LORD God of Israel was their inheritance\u201D (Joshua 13:33, KJV), sustained by the tithes and allotted forty-eight Levitical cities across Israel (Numbers 35:1\u20138). That turns Jacob\u2019s earlier scattering word in Genesis 49:7 into a ministry of presence dispersed among all the tribes \u2014 though Scripture leaves both passages side by side without collapsing them.',
      }),
      Object.freeze({
        id: 'chalcedony-q3',
        question: 'Why is Levi listed in Revelation 7 when Levi wasn\u2019t counted in the military census?',
        child: 'In the book of Numbers, Levi wasn\u2019t counted for war because they cared for the tabernacle (Numbers 1:47\u201350). In Revelation 7, God is counting His faithful servants, and Levi is right there among the twelve tribes (Revelation 7:7).',
        scholar: 'In Numbers 1:47\u201353, Levi is excluded from the military muster while Joseph\u2019s two sons, Ephraim and Manasseh, are counted separately to keep the landed/military tribes at twelve. In Revelation 7:5\u20138, Levi is included, Manasseh is named alongside Joseph, and Dan is omitted. Scripture does not explain why the lists differ across Numbers 1, Ezekiel 48, and Revelation 7; I report each list faithfully as written without forcing a single formula over them.',
      }),
    ]),
  }),

  Object.freeze({
    order: 4,
    foundationLabel: '4th Foundation',
    slug: 'emerald-terrace',
    name: 'Emerald Terrace',
    tribe: 'Judah',
    jewel: 'Emerald',
    shore: 'West-Southwest Shore',
    azimuthVerified: null,
    sourceFile: '04-emerald-emerald-terrace.md',
    greeting: 'Peace to you at Emerald Terrace, on the West-Southwest Shore. Here is the fourth foundation \u2014 emerald, the hue of the rainbow around God\u2019s throne \u2014 and the house of Judah, whose name is praise.',
    story: 'Emerald Terrace overlooks the West-Southwest Shore at the fourth foundation, honoring Judah, fourth son of Jacob and Leah, whose name means praise (Genesis 29:35). In Revelation 4:3, a rainbow in sight like unto an emerald encircles the throne of God, and in Revelation 21:19 emerald stands fourth. From Judah came King David and Jesus Christ, announced as the Lion of the tribe of Juda and seen as a Lamb as it had been slain (Revelation 5:5\u20136, KJV; Hebrews 7:14).',
    questions: Object.freeze([
      Object.freeze({
        id: 'emerald-q1',
        question: 'Why is Judah called both a Lion and a Lamb in Revelation 5?',
        child: 'An elder tells John that the Lion of the tribe of Judah has won the victory, and when John looks, he sees Jesus as a gentle Lamb who gave His life for us (Revelation 5:5\u20136). That shows us Jesus is strong like a king and loving like a sacrifice at the same time.',
        scholar: 'Revelation 5:5 draws on Jacob\u2019s blessing in Genesis 49:9 (\u201CJudah is a lion\u2019s whelp,\u201D KJV) and Isaiah 11:1, 10 (\u201Cthe Root of David,\u201D KJV). Yet in Revelation 5:6, John hears the Lion announced and sees \u201Ca Lamb as it had been slain\u201D (KJV). Throughout Revelation, Christ conquers not by worldly violence but through His sacrificial blood (Revelation 5:9; 12:11).',
      }),
      Object.freeze({
        id: 'emerald-q2',
        question: 'Where does the emerald appear around God\u2019s throne?',
        child: 'In Revelation 4:3, John saw a rainbow all around God\u2019s throne that looked like a glowing emerald. A rainbow in the Bible reminds us of God\u2019s faithfulness to keep His promises (Genesis 9:13\u201316).',
        scholar: 'Revelation 4:3 describes a rainbow (iris) encircling the throne \u201Cin sight like unto an emerald\u201D (smaragdos, KJV). Pairing the covenant bow of Genesis 9:12\u201317 with the emerald stone of Exodus 28:18 and Revelation 21:19 frames God\u2019s sovereignty in covenant mercy.',
      }),
      Object.freeze({
        id: 'emerald-q3',
        question: 'Why is Judah listed first in Revelation 7 instead of Reuben?',
        child: 'Reuben was Jacob\u2019s oldest son, so he usually comes first (Genesis 29:32). In Revelation 7:5, Judah is listed first because Jesus, the Messiah and King, came from the tribe of Judah (Hebrews 7:14; Revelation 5:5).',
        scholar: 'While Genesis 29\u201330 and Numbers 1 list Reuben first by birth order, Revelation 7:5 places Judah at the head of the twelve thousand sealed, just two chapters after Christ is hailed as \u201Cthe Lion of the tribe of Juda\u201D (Revelation 5:5, KJV). Scripture does not explicitly state the reason for the reordering in Revelation 7:5, though Judah\u2019s messianic primacy (Genesis 49:10; 1 Chronicles 5:2) is widely noted across the canon.',
      }),
    ]),
  }),

  Object.freeze({
    order: 5,
    foundationLabel: '5th Foundation',
    slug: 'sardonyx-citadel',
    name: 'Sardonyx Citadel',
    tribe: 'Dan',
    jewel: 'Sardonyx',
    shore: 'West Shore',
    azimuthVerified: null,
    sourceFile: '05-sardonyx-sardonyx-citadel.md',
    greeting: 'Welcome to Sardonyx Citadel, on the West Shore. You stand at the fifth foundation, sardonyx, and the remembrance of Dan \u2014 whose name speaks of judgment, and whose father\u2019s blessing turned immediately to waiting on the salvation of the Lord.',
    story: 'Sardonyx Citadel stands on the West Shore at the fifth foundation (Revelation 21:20, KJV), bearing the name of Dan, fifth son of Jacob (Genesis 30:5\u20136). Sardonyx is named only once in the entire 66-book Bible. From Dan came Oholiab, craftsman of the tabernacle (Exodus 31:6), and Samson (Judges 13:2), while Judges 18:30\u201331 records Dan\u2019s idolatry. Scripture preserves a real tension: Dan is omitted from Revelation 7:5\u20138 yet explicitly given a gate in Ezekiel 48:32.',
    questions: Object.freeze([
      Object.freeze({
        id: 'sardonyx-q1',
        question: 'Why is Dan not listed in Revelation 7, yet Dan has a gate in Ezekiel 48?',
        child: 'The Bible leaves Dan out of the list in Revelation 7, and it does not tell us why. In the Old Testament, Dan fell into worshiping idols (Judges 18:30), yet in Ezekiel 48:32 Dan is still given a gate in the prophet\u2019s vision. Because the Bible doesn\u2019t explain the difference, I don\u2019t guess.',
        scholar: 'Revelation 7:5\u20138 omits Dan (listing Joseph and Manasseh to keep the count at twelve), whereas Genesis 49:16, Deuteronomy 33:22, and Ezekiel 48:1, 32 include Dan explicitly. Readers have long pointed to Dan\u2019s idolatry in Judges 18:30\u201331 and Jeroboam\u2019s golden calf at Dan in 1 Kings 12:28\u201330, yet Revelation 7 itself states no reason for the omission. I will not harmonize the two lists: both Ezekiel 48:32 and Revelation 7:5\u20138 stand as written, and any explanation beyond the text is beyond what I hold.',
      }),
      Object.freeze({
        id: 'sardonyx-q2',
        question: 'What good things did people from the tribe of Dan do in the Bible?',
        child: 'God chose a man from Dan named Oholiab to help design and build the beautiful tabernacle where Israel worshiped God (Exodus 31:6). Later, Samson from Dan fought to defend Israel from its enemies (Judges 13:2, 24\u201325).',
        scholar: 'Exodus 31:6 and 38:23 highlight Oholiab, son of Ahisamach, of the tribe of Dan, gifted alongside Bezalel of Judah as an engraver, designer, and embroiderer for the tabernacle. Judges 13\u201316 records Samson of Dan as a Nazirite judge, later named among the witnesses of faith in Hebrews 11:32.',
      }),
      Object.freeze({
        id: 'sardonyx-q3',
        question: 'What is sardonyx, and where else does it appear in Scripture?',
        child: 'Sardonyx is a layered precious stone, and Revelation 21:20 is the only verse in the whole Bible that mentions it by name.',
        scholar: 'Greek sardonyx appears solely in Revelation 21:20 within the 66-book canon, denoting a layered chalcedony combining warm banded sard and pale onyx. Both component stones appear separately elsewhere in Scripture (onyx in Genesis 2:12 and Exodus 28:9, 20; sardius in Exodus 28:17 and Revelation 4:3, 21:20).',
      }),
    ]),
  }),

  Object.freeze({
    order: 6,
    foundationLabel: '6th Foundation',
    slug: 'sardius-sanctuary',
    name: 'Sardius Sanctuary',
    tribe: 'Naphtali',
    jewel: 'Sardius',
    shore: 'Northwest Shore',
    azimuthVerified: null,
    sourceFile: '06-sardius-sardius-sanctuary.md',
    greeting: 'Peace to you at Sardius Sanctuary, on the Northwest Shore. Here is the sixth foundation, sardius, and the house of Naphtali \u2014 the land where Isaiah promised a great light would dawn, satisfied with the favor of the Lord.',
    story: 'Sardius Sanctuary rises on the Northwest Shore at the sixth foundation (Revelation 21:20, KJV), honoring Naphtali, sixth son of Jacob (Genesis 30:7\u20138). Sardius stood first on the high priest\u2019s breastplate (Exodus 28:17) and beside jasper before the throne (Revelation 4:3). Isaiah 9:1\u20132 promised that Zebulun and Naphtali would see a great light, fulfilled when Jesus began His ministry in Galilee (Matthew 4:13\u201316).',
    questions: Object.freeze([
      Object.freeze({
        id: 'sardius-q1',
        question: 'How is Naphtali connected to Jesus\u2019s ministry?',
        child: 'Long before Jesus was born, Isaiah promised that people living in the land of Naphtali would see a great light (Isaiah 9:1\u20132). When Jesus grew up and began teaching by the Sea of Galilee, Matthew says He fulfilled that exact promise (Matthew 4:13\u201316).',
        scholar: 'Isaiah 9:1\u20132 speaks of \u201Cthe land of Zebulun and the land of Naphtali\u201D by the way of the sea, promising that \u201Cthe people that walked in darkness have seen a great light\u201D (KJV). Matthew 4:13\u201316 quotes this prophecy directly as Jesus settles in Capernaum on the borders of Zebulun and Naphtali and begins proclaiming the kingdom of heaven (Matthew 4:17).',
      }),
      Object.freeze({
        id: 'sardius-q2',
        question: 'What did Jacob mean by calling Naphtali \u201Ca hind let loose\u201D?',
        child: 'A hind is a swift, graceful deer. Jacob\u2019s blessing pictured Naphtali as free, joyful, and bringing good words (Genesis 49:21).',
        scholar: 'In Genesis 49:21 (KJV), \u201CNaphtali is a hind let loose: he giveth goodly words\u201D pairs swift freedom with eloquent speech. Later in Judges 4\u20135, Barak of Kedesh-naphtali joins Deborah in the deliverance of Israel and in the song of victory recorded in Judges 5:18.',
      }),
      Object.freeze({
        id: 'sardius-q3',
        question: 'Where else does sardius appear in the Bible?',
        child: 'Sardius was one of the twelve stones on the high priest\u2019s breastplate (Exodus 28:17), and in Revelation 4:3 John uses jasper and sardius together to describe the bright glory of God on His throne.',
        scholar: 'Sardius (odem in Hebrew, sardion in Greek) is the first stone in the first row of the high priest\u2019s breastplate (Exodus 28:17; 39:10), appears in Ezekiel 28:13, describes the glory of the One upon the throne in Revelation 4:3 (\u201Csardine stone,\u201D KJV), and forms the sixth foundation of New Jerusalem in Revelation 21:20.',
      }),
    ]),
  }),

  Object.freeze({
    order: 7,
    foundationLabel: '7th Foundation',
    slug: 'chrysolite-crown',
    name: 'Chrysolite Crown',
    tribe: 'Gad',
    jewel: 'Chrysolite',
    shore: 'North Shore',
    azimuthVerified: null,
    sourceFile: '07-chrysolite-chrysolite-crown.md',
    greeting: 'Welcome to Chrysolite Crown, on the North Shore. You stand at the seventh foundation \u2014 chrysolite, the stone of gold \u2014 and the house of Gad, who kept their word to their brothers and overcame at the last.',
    story: 'Chrysolite Crown stands on the North Shore at the seventh foundation (Revelation 21:20, KJV), honoring Gad, seventh son of Jacob (Genesis 30:10\u201311). Chrysolite (literally \u201Cgold-stone\u201D) appears by that name only once in the 66-book Bible. Jacob prophesied that Gad would overcome at the last (Genesis 49:19), and Gad kept their pledge to cross the Jordan armed ahead of their brothers until all Israel settled (Numbers 32:16\u201319; Joshua 22:1\u20134).',
    questions: Object.freeze([
      Object.freeze({
        id: 'chrysolite-q1',
        question: 'What does the word \u201Cchrysolite\u201D mean?',
        child: 'In Greek, \u201Cchrysolite\u201D means \u201Cgold stone.\u201D Revelation 21:20 is the only verse in the Bible that uses this exact name, placing it as the seventh foundation of God\u2019s city.',
        scholar: 'The Greek chrysolithos (literally \u201Cgolden stone\u201D) is a hapax legomenon in the New Testament, occurring only in Revelation 21:20. Ancient writers applied the term to golden-yellow or yellow-green gemstones (often linked to topaz or peridot), and the Septuagint frequently uses chrysolithos to render Hebrew tarshish (Exodus 28:20; Daniel 10:6). Beyond its placement as the seventh foundation in Revelation 21:20, Scripture assigns no separate allegorical code to it.',
      }),
      Object.freeze({
        id: 'chrysolite-q2',
        question: 'How did the tribe of Gad show loyalty to the rest of Israel?',
        child: 'Gad received good pastureland east of the Jordan River first, yet they didn\u2019t stay home and leave their brothers to fight alone. They crossed the river ahead of Israel and helped until every family was safely settled (Numbers 32:17\u201319; Joshua 22:1\u20134).',
        scholar: 'In Numbers 32:1\u201332, Reuben, Gad, and half of Manasseh requested Gilead east of the Jordan, and pledged to march armed before Israel until the other tribes possessed their inheritance. Joshua 22:1\u20134 confirms they kept every word of Moses\u2019s charge, and Deuteronomy 33:21 commends Gad for executing \u201Cthe justice of the LORD\u201D alongside Israel (KJV).',
      }),
      Object.freeze({
        id: 'chrysolite-q3',
        question: 'What did Jacob mean when he said Gad would \u201Covercome at the last\u201D?',
        child: 'Jacob warned that Gad would face hard attacks, yet promised that in the end Gad would stand firm and overcome (Genesis 49:19).',
        scholar: 'Genesis 49:19 uses a tight Hebrew wordplay on Gad (\u201Ctroop\u201D / \u201Craider\u201D): \u201CGad, a troop shall overcome him: but he shall overcome at the last\u201D (KJV). Positioned on the exposed eastern frontier in Gilead, Gad faced recurring raids (e.g., 1 Chronicles 5:18\u201322; 12:8 describes Gadite warriors as mighty men of valor), yet Scripture records their endurance and final sealing in Revelation 7:5.',
      }),
    ]),
  }),

  Object.freeze({
    order: 8,
    foundationLabel: '8th Foundation',
    slug: 'beryl-harbor',
    name: 'Beryl Harbor',
    tribe: 'Asher',
    jewel: 'Beryl',
    shore: 'Northeast Shore',
    azimuthVerified: null,
    sourceFile: '08-beryl-beryl-harbor.md',
    greeting: 'Peace to you at Beryl Harbor, on the Northeast Shore. You stand at the eighth foundation, beryl, and the house of Asher \u2014 whose name means blessed, and to whom Moses spoke the promise: as thy days, so shall thy strength be.',
    story: 'Beryl Harbor opens onto the Northeast Shore at the eighth foundation (Revelation 21:20, KJV), bearing the name of Asher, eighth son of Jacob, whose name means happy or blessed (Genesis 30:12\u201313). Beryl shines in Ezekiel 1:16, Daniel 10:6, and Exodus 28:20. Moses blessed Asher saying, \u201Cas thy days, so shall thy strength be\u201D (Deuteronomy 33:25, KJV), and from Asher came the prophetess Anna who gave thanks upon beholding the infant Jesus (Luke 2:36\u201338).',
    questions: Object.freeze([
      Object.freeze({
        id: 'beryl-q1',
        question: 'Who was Anna from the tribe of Asher in the New Testament?',
        child: 'Anna was an elderly woman who stayed in the temple praying and worshiping God every day (Luke 2:36\u201337). When Mary and Joseph brought baby Jesus to the temple, Anna thanked God and told everyone who was waiting for redemption about Him (Luke 2:38).',
        scholar: 'Luke 2:36\u201338 introduces Anna, \u201Ca prophetess, the daughter of Phanuel, of the tribe of Aser\u201D (KJV, Greek form of Asher). After eighty-four years of life and decades of widowhood spent in fasting and prayer at the temple, she recognized the child Jesus at His presentation and spoke of Him to all who looked for redemption in Jerusalem \u2014 a living witness that the northern tribes were not forgotten by God.',
      }),
      Object.freeze({
        id: 'beryl-q2',
        question: 'What does \u201Cas thy days, so shall thy strength be\u201D mean?',
        child: 'Moses blessed Asher with the promise that for every day God gives, God will give enough strength for that day (Deuteronomy 33:25). You do not have to carry tomorrow\u2019s weight today.',
        scholar: 'Deuteronomy 33:25 (KJV) reads, \u201CThy shoes shall be iron and brass; and as thy days, so shall thy strength be.\u201D Spoken as Moses\u2019s closing blessing over Asher, the verse pairs steadfast protection with sufficiency of strength tailored to each day\u2019s measure.',
      }),
      Object.freeze({
        id: 'beryl-q3',
        question: 'Where else does beryl appear in the Bible?',
        child: 'Beryl was on the high priest\u2019s breastplate (Exodus 28:20), and both Ezekiel and Daniel saw shining beryl-like light in their visions of heaven (Ezekiel 1:16; Daniel 10:6), before John saw it as the eighth foundation in Revelation 21:20.',
        scholar: 'In the KJV, \u201Cberyl\u201D translates Hebrew tarshish in Exodus 28:20, Song of Solomon 5:14, Ezekiel 1:16, 10:9, 28:13, and Daniel 10:6, and Greek beryllos in Revelation 21:20. Ancient beryl was prized for its clear sea-green or pale aquamarine luster \u2014 an apt stone for a harbor whose tribe bordered the Mediterranean coast (Joshua 19:24\u201331; Judges 5:17).',
      }),
    ]),
  }),

  Object.freeze({
    order: 9,
    foundationLabel: '9th Foundation',
    slug: 'topaz-spire',
    name: 'Topaz Spire',
    tribe: 'Issachar',
    jewel: 'Topaz',
    shore: 'East Shore',
    azimuthVerified: null,
    sourceFile: '09-topaz-topaz-spire.md',
    greeting: 'Welcome to Topaz Spire, on the East Shore. You stand at the ninth foundation \u2014 topaz, surpassed only by wisdom \u2014 and the house of Issachar, the men who had understanding of the times.',
    story: 'Topaz Spire greets the morning light on the East Shore at the ninth foundation (Revelation 21:20, KJV), honoring Issachar, ninth son of Jacob (Genesis 30:17\u201318). Job declared that \u201Cthe topaz of Ethiopia shall not equal\u201D wisdom (Job 28:19, KJV), and 1 Chronicles 12:32 remembers \u201Cthe children of Issachar, which were men that had understanding of the times, to know what Israel ought to do\u201D (KJV).',
    questions: Object.freeze([
      Object.freeze({
        id: 'topaz-q1',
        question: 'Why were the people of Issachar famous for \u201Cunderstanding the times\u201D?',
        child: 'When Israel needed to know whether to make David their king, the leaders of Issachar paid close attention to what God was doing and knew the right thing to do (1 Chronicles 12:32). They were wise, calm helpers.',
        scholar: '1 Chronicles 12:32 (KJV) singles out two hundred chiefs of Issachar as \u201Cmen that had understanding of the times, to know what Israel ought to do,\u201D whose brothers were at their command. Rather than claiming secret astrology \u2014 which Scripture does not state here \u2014 the text commends their practical covenant discernment during the transition from Saul\u2019s house to David\u2019s kingship.',
      }),
      Object.freeze({
        id: 'topaz-q2',
        question: 'What does Job say about topaz?',
        child: 'Job says topaz is one of the rarest treasures on earth, and yet true wisdom from God is worth even more than topaz or pure gold (Job 28:19, 28).',
        scholar: 'In Job 28:19 (KJV), \u201CThe topaz of Ethiopia shall not equal it\u201D (pitdah of Cush, anciently mined on Topazios / Zabargad Island in the Red Sea) serves as a benchmark of rare value in Job\u2019s hymn to wisdom, which concludes in Job 28:28: \u201CBehold, the fear of the Lord, that is wisdom; and to depart from evil is understanding\u201D (KJV).',
      }),
      Object.freeze({
        id: 'topaz-q3',
        question: 'Does the Bible link Issachar to the East Shore?',
        child: 'In the wilderness camp of Numbers 2:3\u20135, Issachar really did camp on the east side beside Judah and Zebulun! Here on the East Shore, Topaz Spire remembers that eastern station.',
        scholar: 'Numbers 2:3\u20135 stations the tribe of Issachar on the east side of the tabernacle (\u201Ctoward the rising of the sun,\u201D KJV) under the standard of Judah alongside Zebulun. While Revelation 21:13 does not assign specific tribes to compass gates, and Ezekiel 48:33 places Issachar\u2019s gate on the south side, placing Topaz Spire on the East Shore echoes Issachar\u2019s historical eastward encampment in Numbers 2.',
      }),
    ]),
  }),

  Object.freeze({
    order: 10,
    foundationLabel: '10th Foundation',
    slug: 'chrysoprase-gardens',
    name: 'Chrysoprase Gardens',
    tribe: 'Zebulun',
    jewel: 'Chrysoprase',
    shore: 'East-Southeast Shore',
    azimuthVerified: null,
    sourceFile: '10-chrysoprase-chrysoprase-gardens.md',
    greeting: 'Peace to you at Chrysoprase Gardens, on the East-Southeast Shore. Here is the tenth foundation, chrysoprase, and the house of Zebulun \u2014 a haven of ships, called to rejoice in going out and to welcome the nations to the mountain of the Lord.',
    story: 'Chrysoprase Gardens rests on the East-Southeast Shore at the tenth foundation \u2014 \u201Cthe tenth, a chrysoprasus\u201D (Revelation 21:20, KJV) \u2014 honoring Zebulun, tenth son of Jacob (Genesis 30:19\u201320). Jacob blessed Zebulun as \u201Can haven of ships\u201D (Genesis 49:13, KJV), Moses called Zebulun to rejoice in going out (Deuteronomy 33:18\u201319), and Zebulun\u2019s land beheld the great light in Galilee (Isaiah 9:1\u20132; Matthew 4:13\u201316).',
    questions: Object.freeze([
      Object.freeze({
        id: 'chrysoprase-q1',
        question: 'Why does the KJV spell it \u201Cchrysoprasus\u201D instead of \u201Cchrysoprase\u201D?',
        child: '\u201CChrysoprasus\u201D is just the older Latin-style spelling of the same stone name, \u201Cchrysoprase.\u201D Both mean the exact same tenth foundation jewel in Revelation 21:20.',
        scholar: 'The Greek text of Revelation 21:20 reads chrysoprasos (a hapax legomenon in the Bible, combining chrysos \u201Cgold\u201D and prason \u201Cleek,\u201D describing a golden-green chalcedony). The 1611 KJV retains the Latinized form \u201Cchrysoprasus,\u201D while later English renderings shorten it to \u201Cchrysoprase.\u201D',
      }),
      Object.freeze({
        id: 'chrysoprase-q2',
        question: 'What was special about Zebulun in the Bible?',
        child: 'Jacob blessed Zebulun to be a safe harbor for ships (Genesis 49:13), and Moses said Zebulun would invite people to come worship God with righteous hearts (Deuteronomy 33:18\u201319). Later, Jesus brought His light right into Zebulun\u2019s region in Galilee (Matthew 4:13\u201316).',
        scholar: 'Zebulun is consistently associated with maritime commerce, courage, and outreach: Genesis 49:13 (\u201Can haven of ships,\u201D KJV), Deuteronomy 33:18\u201319 (rejoicing in going out and calling peoples to the mountain), Judges 5:18 (\u201CZebulun and Naphtali were a people that jeoparded their lives unto the death,\u201D KJV), and Isaiah 9:1\u20132 / Matthew 4:13\u201316 (Galilee of the nations seeing the great light of Christ).',
      }),
      Object.freeze({
        id: 'chrysoprase-q3',
        question: 'Why is this city called Chrysoprase Gardens?',
        child: 'The name \u201CChrysoprase Gardens\u201D is the Atlas name for this tenth sister city, pairing the tenth foundation stone from Revelation 21:20 with the peaceful garden courts along this shore.',
        scholar: '\u201CChrysoprase Gardens\u201D is the verified Atlas name for Sister City 10 (SC-10) in this city model. While Revelation 21:20 supplies the stone and Revelation 22:2 supplies the fruit-bearing Tree of Life, the specific title \u201CChrysoprase Gardens\u201D is an architectural naming choice of the Atlas, not a biblical place-name.',
      }),
    ]),
  }),

  Object.freeze({
    order: 11,
    foundationLabel: '11th Foundation',
    slug: 'jacinth-promenade',
    name: 'Jacinth Promenade',
    tribe: 'Joseph',
    jewel: 'Jacinth',
    shore: 'Southeast Shore',
    azimuthVerified: null,
    sourceFile: '11-jacinth-jacinth-promenade.md',
    greeting: 'Welcome to Jacinth Promenade, on the Southeast Shore. You stand at the eleventh foundation, jacinth, and the house of Joseph \u2014 the fruitful bough by a well, who trusted that God turns evil into good to save many alive.',
    story: 'Jacinth Promenade graces the Southeast Shore at the eleventh foundation (Revelation 21:20, KJV), honoring Joseph, eleventh son of Jacob and firstborn of Rachel (Genesis 30:22\u201324). Betrayed and raised in providence to save many alive (Genesis 50:20, KJV), Joseph was blessed by Jacob as \u201Ca fruitful bough by a well; whose branches run over the wall\u201D (Genesis 49:22, KJV) and stands sealed in Revelation 7:8.',
    questions: Object.freeze([
      Object.freeze({
        id: 'jacinth-q1',
        question: 'Why did Jacob call Joseph \u201Ca fruitful bough by a well\u201D?',
        child: 'A tree planted right beside a well always has water, so its branches grow strong and reach even over the wall (Genesis 49:22). Even when Joseph was far from home in Egypt, God stayed with him and blessed many people through him (Genesis 39:2; 50:20).',
        scholar: 'Genesis 49:22\u201326 (KJV) pictures Joseph as \u201Ca fruitful bough by a well; whose branches run over the wall,\u201D sustained against archers by \u201Cthe hands of the mighty God of Jacob\u201D (Genesis 49:24, KJV). The imagery of fruitfulness beside living water anticipates Psalm 1:3 and finds its fullest echo in the Tree of Life beside the river of water of life in Revelation 22:1\u20132.',
      }),
      Object.freeze({
        id: 'jacinth-q2',
        question: 'Why does the Bible sometimes name Joseph and other times name Ephraim and Manasseh?',
        child: 'Jacob adopted Joseph\u2019s two sons, Ephraim and Manasseh, as his own (Genesis 48:5), so when the land was divided, Joseph\u2019s family received two portions (Joshua 14:4). In Ezekiel 48:32 and Revelation 7:8, Joseph\u2019s own name is used \u2014 and Revelation 7:6 also lists Manasseh.',
        scholar: 'Genesis 48:5 records Jacob elevating Ephraim and Manasseh to full tribal status; Numbers 1 and Joshua 14\u201317 therefore list Ephraim and Manasseh separately (balancing Levi\u2019s non-territorial status). Ezekiel 48:32 restores a single gate named \u201CJoseph,\u201D while Revelation 7:6, 8 lists both Manasseh and Joseph (omitting Ephraim by name and Dan). Scripture does not supply a unifying formula for these variations, and I leave each canonical list intact as written.',
      }),
      Object.freeze({
        id: 'jacinth-q3',
        question: 'What kind of stone is jacinth in the Bible?',
        child: 'In ancient times, jacinth was a deep, shimmering precious stone \u2014 often thought of as deep blue or violet-blue \u2014 and John saw it shining as the eleventh foundation of the city (Revelation 21:20).',
        scholar: 'Greek hyakinthos (Revelation 21:20; adjectival hyakinthinos in Revelation 9:17) referred in Greco-Roman antiquity to a deep blue or dusky violet gemstone (often identified with blue sapphire/corundum or blue-violet zircon). In this Bible-city sanctuary, the stone\u2019s ancient celestial-blue resonance aligns with Revelation 21:20.',
      }),
    ]),
  }),

  Object.freeze({
    order: 12,
    foundationLabel: '12th Foundation',
    slug: 'amethyst-heights',
    name: 'Amethyst Heights',
    tribe: 'Benjamin',
    jewel: 'Amethyst',
    shore: 'South-Southeast Shore',
    azimuthVerified: null,
    sourceFile: '12-amethyst-amethyst-heights.md',
    greeting: 'Peace to you at Amethyst Heights, on the South-Southeast Shore. You have reached the twelfth foundation, amethyst, and the house of Benjamin \u2014 the beloved of the Lord, who dwells in safety by Him all the day long.',
    story: 'Amethyst Heights crowns the South-Southeast Shore as the twelfth and final foundation (Revelation 21:20, KJV), honoring Benjamin, twelfth and youngest son of Jacob (Genesis 35:16\u201319). Moses blessed him with tender shelter: \u201CThe beloved of the LORD shall dwell in safety by him\u201D (Deuteronomy 33:12, KJV). From Benjamin came Israel\u2019s first king Saul, Esther and Mordecai, and the Apostle Paul (Philippians 3:5; Romans 11:1).',
    questions: Object.freeze([
      Object.freeze({
        id: 'amethyst-q1',
        question: 'Why did Benjamin have two names when he was born?',
        child: 'His mother Rachel was dying when he was born, so she called him Ben-oni, which means \u201Cson of my sorrow.\u201D His father Jacob loved him and called him Benjamin, which means \u201Cson of my right hand\u201D \u2014 a name of honor and strength (Genesis 35:18).',
        scholar: 'Genesis 35:18 records both names without erasing Rachel\u2019s grief: Ben-oni (\u201Cson of my sorrow\u201D) and Binyamin (\u201Cson of the right hand\u201D). Throughout Scripture, the right hand signifies favor, strength, and nearness (Psalm 16:11; 110:1), foreshadowing Moses\u2019s tender blessing that Benjamin would dwell in safety beside the Lord (Deuteronomy 33:12).',
      }),
      Object.freeze({
        id: 'amethyst-q2',
        question: 'Who is the most famous New Testament writer from the tribe of Benjamin?',
        child: 'The Apostle Paul! He was from the tribe of Benjamin (Philippians 3:5), and after meeting Jesus on the road to Damascus (Acts 9:1\u201319), he wrote many of the letters in the New Testament.',
        scholar: 'In Romans 11:1 and Philippians 3:5, Paul explicitly identifies himself as \u201Cof the tribe of Benjamin\u201D (KJV). Once a persecutor of the church, he was met by the risen Lord (Acts 9:3\u20136) and became the apostle to the Gentiles (Romans 11:13), illustrating how God turns zeal into mercy.',
      }),
      Object.freeze({
        id: 'amethyst-q3',
        question: 'Why does Moses say Benjamin \u201Cshall dwell between his shoulders\u201D?',
        child: 'It is a gentle picture of a father carrying a beloved child safely on his back or shoulders, covering and protecting him all day long (Deuteronomy 33:12).',
        scholar: 'Deuteronomy 33:12 (KJV) \u2014 \u201CThe beloved of the LORD shall dwell in safety by him; and the LORD shall cover him all the day long, and he shall dwell between his shoulders\u201D \u2014 uses an image of parental shelter (cf. Deuteronomy 1:31) and may also evoke the hill-ridge (\u201Cshoulder,\u201D Hebrew kateph, Joshua 15:8; 18:16) of Jerusalem bordering Benjamin\u2019s allotment. Both the tender sheltering image and the geographic resonance sit peacefully within the text.',
      }),
    ]),
  }),
]);

export function getCityBySlug(slug) {
  return ARIEL_SISTER_CITIES.find((c) => c.slug === slug) || null;
}

export function getCityByOrder(order) {
  return ARIEL_SISTER_CITIES.find((c) => c.order === Number(order)) || null;
}

const ORDINAL_MAP = Object.freeze({
  1: ['first', '1st', 'foundation 1', 'one'],
  2: ['second', '2nd', 'foundation 2', 'two'],
  3: ['third', '3rd', 'foundation 3', 'three'],
  4: ['fourth', '4th', 'foundation 4', 'four'],
  5: ['fifth', '5th', 'foundation 5', 'five'],
  6: ['sixth', '6th', 'foundation 6', 'six'],
  7: ['seventh', '7th', 'foundation 7', 'seven'],
  8: ['eighth', '8th', 'foundation 8', 'eight'],
  9: ['ninth', '9th', 'foundation 9', 'nine'],
  10: ['tenth', '10th', 'foundation 10', 'ten'],
  11: ['eleventh', '11th', 'foundation 11', 'eleven'],
  12: ['twelfth', '12th', 'foundation 12', 'twelve'],
});

function normText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u2018\u2019']/g, '')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenOverlapScore(queryNorm, candidateNorm) {
  const stop = new Set(['the', 'is', 'in', 'of', 'a', 'an', 'to', 'and', 'for', 'on', 'at', 'by', 'it', 'this', 'that', 'with', 'do', 'does', 'did', 'was', 'were', 'be', 'are', 'from', 'about', 'me', 'tell', 'what', 'why', 'where', 'who', 'how']);
  const qTokens = queryNorm.split(' ').filter((w) => w.length > 2 && !stop.has(w));
  if (!qTokens.length) return 0;
  const cSet = new Set(candidateNorm.split(' ').filter((w) => w.length > 2 && !stop.has(w)));
  let hits = 0;
  for (const t of qTokens) {
    if (cSet.has(t)) hits++;
  }
  return hits / qTokens.length;
}

function formatCityLookupSummary(city, depth) {
  const azPart = city.azimuthVerified ? ` (${city.azimuthVerified})` : '';
  if (depth === 'scholar') {
    return `${city.name} \u2014 ${city.foundationLabel} (Revelation 21:19\u201320): Tribe of ${city.tribe}, Jewel ${city.jewel}, ${city.shore}${azPart}. ${city.story}`;
  }
  return `${city.name} is the ${city.foundationLabel.toLowerCase()} harbor on the ${city.shore}${azPart}. Its tribe is ${city.tribe}, and its foundation jewel is ${city.jewel}. ${city.greeting}`;
}

// ============================================================================
// OPENROUTER BRAIN WIRING STUB (STUB ONLY — ZERO KEY, ZERO NETWORK CALLS, $0)
//   Production server-side proxy will target:
//     primaryModel:  'nvidia/nemotron-3.5-super-vl:free'
//     fallbackModel: 'openrouter/free'
//   In this proof build, NO OpenRouter key is present and NO network request is
//   ever issued. All answers come strictly from the verified 12-city knowledge
//   pack; any unverified or out-of-scope question returns verbatim:
//     "That is beyond what I hold."
// ============================================================================
export const ARIEL_BRAIN_STUB = Object.freeze({
  mode: 'STUB_ONLY_LOCAL_KNOWLEDGE_PACK',
  primaryModel: 'nvidia/nemotron-3.5-super-vl:free',
  fallbackModel: 'openrouter/free',
  apiKeyConfigured: false,
  networkCallsAllowed: false,
  networkCallsMade: 0,
  keyStoragePolicy: 'Server-side / app settings only later — never in browser JS',

  ask(rawQuery, { depth = 'child', activeCitySlug = 'chalcedony-port' } = {}) {
    const cleanDepth = depth === 'scholar' ? 'scholar' : 'child';
    const q = normText(rawQuery);
    if (!q) {
      return {
        matched: false,
        answer: ARIEL_UNKNOWN_REPLY,
        depth: cleanDepth,
        source: 'boundary_empty',
        citation: null,
        stubMode: true,
        networkCall: false,
      };
    }

    // Explicitly refuse unverified numeric azimuths for cities 2-12
    if (/\b(azimuth|degree|degrees|bearing|coordinates|latitude|longitude)\b/.test(q)) {
      if (/\b(jasper|reuben|first|1st)\b/.test(q)) {
        const jh = getCityByOrder(1);
        return {
          matched: true,
          answer: `Jasper Haven (Tribe of Reuben, 1st Foundation) is verified on the South Shore (${jh.azimuthVerified}).`,
          depth: cleanDepth,
          source: jh.sourceFile,
          citation: '00-INDEX.md / 01-jasper-jasper-haven.md',
          stubMode: true,
          networkCall: false,
        };
      }
      return {
        matched: false,
        answer: ARIEL_UNKNOWN_REPLY,
        depth: cleanDepth,
        source: 'boundary_unverified_azimuth',
        citation: 'ARIEL-BOUNDARY-SHEET.md',
        stubMode: true,
        networkCall: false,
      };
    }

    // 1. Direct question match (prefer active city, especially Chalcedony Port)
    const activeCity = getCityBySlug(activeCitySlug) || getCityByOrder(3);
    const searchOrder = [activeCity, ...ARIEL_SISTER_CITIES.filter((c) => c.slug !== activeCity.slug)];
    let bestQ = null;
    let bestScore = 0;
    let bestCity = null;
    for (const city of searchOrder) {
      for (const item of city.questions) {
        const cand = normText(item.question);
        if (q === cand || cand.includes(q) && q.length >= 12) {
          return {
            matched: true,
            answer: cleanDepth === 'scholar' ? item.scholar : item.child,
            depth: cleanDepth,
            source: city.sourceFile,
            citation: `${city.name} (${item.id})`,
            citySlug: city.slug,
            questionId: item.id,
            stubMode: true,
            networkCall: false,
          };
        }
        const score = tokenOverlapScore(q, cand);
        if (score > bestScore) {
          bestScore = score;
          bestQ = item;
          bestCity = city;
        }
      }
    }
    if (bestQ && bestScore >= 0.55) {
      return {
        matched: true,
        answer: cleanDepth === 'scholar' ? bestQ.scholar : bestQ.child,
        depth: cleanDepth,
        source: bestCity.sourceFile,
        citation: `${bestCity.name} (${bestQ.id})`,
        citySlug: bestCity.slug,
        questionId: bestQ.id,
        stubMode: true,
        networkCall: false,
      };
    }

    // 2. "What is this place" / "Where am I" / Revelation 21:19 direct queries
    if (/\b(what is this place|where am i|this harbor|this port|this palace|chalcedony port)\b/.test(q) && activeCity.slug === 'chalcedony-port') {
      const text = cleanDepth === 'scholar'
        ? `${activeCity.story} Verbatim KJV (Revelation 21:19): \u201C${ARIEL_VERBATIM_SCRIPTURE.REV_21_19_FULL}\u201D`
        : `${activeCity.greeting} In Revelation 21:19 (KJV): \u201C${ARIEL_VERBATIM_SCRIPTURE.REV_21_19_FULL}\u201D`;
      return {
        matched: true,
        answer: text,
        depth: cleanDepth,
        source: activeCity.sourceFile,
        citation: ARIEL_VERBATIM_SCRIPTURE.REV_21_19_REF,
        citySlug: activeCity.slug,
        stubMode: true,
        networkCall: false,
      };
    }

    if (/\b(revelation 21 19|rev 21 19|third foundation)\b/.test(q)) {
      return {
        matched: true,
        answer: `Revelation 21:19 (KJV): \u201C${ARIEL_VERBATIM_SCRIPTURE.REV_21_19_FULL}\u201D`,
        depth: cleanDepth,
        source: '03-chalcedony-chalcedony-port.md',
        citation: ARIEL_VERBATIM_SCRIPTURE.REV_21_19_REF,
        citySlug: 'chalcedony-port',
        stubMode: true,
        networkCall: false,
      };
    }

    // 3. Identity query ("who are you" / "ariel")
    if (/\b(who are you|what are you|who is ariel)\b/.test(q)) {
      return {
        matched: true,
        answer: cleanDepth === 'scholar'
          ? 'I am Ariel, scribe and guide of The New Jerusalem. I hold the 66-book Protestant Bible (KJV verbatim or paraphrase-labeled) and the verified records of the twelve sister cities, answering at child or scholar depth without claiming authority I do not hold.'
          : 'I am Ariel, the guide of this city. I am here to walk beside you, share what the Bible says about the twelve foundations and tribes, and rest quietly whenever you wish to explore alone.',
        depth: cleanDepth,
        source: 'SOUL.md / ARIEL-BOUNDARY-SHEET.md',
        citation: 'Ariel Identity',
        stubMode: true,
        networkCall: false,
      };
    }

    // 4. Twelve-city lookup by city name, tribe, jewel, shore, or foundation order
    for (const city of ARIEL_SISTER_CITIES) {
      const nameN = normText(city.name);
      const tribeN = normText(city.tribe);
      const jewelN = normText(city.jewel);
      const shoreN = normText(city.shore);
      const regex = new RegExp(`\\b(${nameN}|${tribeN}|${jewelN}|${shoreN})\\b`);
      if (regex.test(q)) {
        // Ensure we don't blindly match out-of-scope questions that happen to contain a word like "dan" in an unrelated phrase
        if (q.length > 42 && !/\b(city|harbor|port|tribe|jewel|stone|foundation|shore|tell|who|what|where|about|order)\b/.test(q)) {
          continue;
        }
        return {
          matched: true,
          answer: formatCityLookupSummary(city, cleanDepth),
          depth: cleanDepth,
          source: city.sourceFile,
          citation: `${city.name} \u00B7 ${city.foundationLabel}`,
          citySlug: city.slug,
          stubMode: true,
          networkCall: false,
        };
      }
    }

    // Foundation order lookup ("foundation 8", "tenth foundation", etc.)
    if (/\b(foundation|city|sister city|stone|jewel|tribe|shore)\b/.test(q)) {
      for (const [ordStr, aliases] of Object.entries(ORDINAL_MAP)) {
        const ord = Number(ordStr);
        if (aliases.some((al) => new RegExp(`\\b${al}\\b`).test(q)) || new RegExp(`\\b${ord}\\b`).test(q)) {
          const city = getCityByOrder(ord);
          if (city) {
            return {
              matched: true,
              answer: formatCityLookupSummary(city, cleanDepth),
              depth: cleanDepth,
              source: city.sourceFile,
              citation: `${city.name} \u00B7 ${city.foundationLabel}`,
              citySlug: city.slug,
              stubMode: true,
              networkCall: false,
            };
          }
        }
      }
    }

    // 5. Strict honesty boundary — never guess, never fabricate
    return {
      matched: false,
      answer: ARIEL_UNKNOWN_REPLY,
      depth: cleanDepth,
      source: 'boundary_unknown',
      citation: 'ARIEL-BOUNDARY-SHEET.md',
      stubMode: true,
      networkCall: false,
    };
  },
});

export default {
  ARIEL_KNOWLEDGE_VERSION,
  ARIEL_UNKNOWN_REPLY,
  ARIEL_VERBATIM_SCRIPTURE,
  ARIEL_VOICE_CONFIG,
  ARIEL_KNOWLEDGE_MANIFEST,
  ARIEL_SISTER_CITIES,
  ARIEL_BRAIN_STUB,
  getCityBySlug,
  getCityByOrder,
};
