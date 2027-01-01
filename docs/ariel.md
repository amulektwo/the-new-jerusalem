# Ariel, the city's tutor

Ariel is a pearl set in a gold ring with twelve stones. She lives in the city, walks a
learner through it, and teaches what John saw. She is fully additive: two tags in
`index.html`, one stylesheet, and `src/ariel/`. No existing city file is changed, so she
can be lifted onto another branch by copying those files and tags.

## Why she looks and behaves the way she does

- **A pearl, because the gates are pearls** (Revelation 21:21). The light inside her takes
  the color of the foundation stone nearest to the learner, so she shows where you are.
- **Twelve settings, twelve lessons.** Each finished lesson lights one stone, in John's
  order (Revelation 21:19-20). Her ring is the progress bar.
- **Her name** is an old name for Jerusalem (Isaiah 29:1).
- **She never speaks first, and never moves the learner's view without a tap.**
- **She talks like a person.** Greetings and small talk always get a warm answer, never a refusal.
  Anything said to her or about her is answered. She declines only what is truly outside her
  world, and always offers something she can do.
- **She does not bluff.** If she has no prepared answer she says so and offers the closest
  passage, or nothing.

## What she does

| | |
|---|---|
| Open | Tap the pearl. On wide screens she opens like a gate with two leaves: the conversation on the left, Passages on the right, the city in view between them. On phones and upright tablets she is one sheet from the bottom edge. |
| Move | Drag the pearl anywhere. Mouse, touch, or arrow keys. She remembers her place. Drag the sheet's top edge to make it taller, or down to close it. |
| Hide | One tap. She flies to her seat in the top bar and nothing is left over the city. Call her back from the seat, the Sanctuary Menu, or `R`. `Hide UI` hides her too. |
| Cite | Every verse she uses is a numbered pearl in the answer and a card in Passages, with the exact KJV text, **Open chapter**, and **Fly there** where the city has the place. |
| Answer | Guide or Scholar, Swift or Deep. In this phase the modes change four sample questions. |
| Keep chats | Saved in this browser only. Search, archive, restore, delete. |
| Teach | The twelve lessons, unchanged. |
| Write or talk | Everything works in writing. The microphone turns speech into text where the browser offers it. |

City controls that would lie under her (the walking stick, the water button) are put aside while
she is open and come back when she closes.

## Phase A: what is a sample and what is real

- **Samples.** Every answer is written by hand. Nothing is searched for or generated. The panel says so.
- **Real.** `verify.js` opens each cited verse in the KJV and compares every quoted word before the
  answer is shown. A line that fails is left out and the visitor is told. If the opening statement
  fails, she says she does not find it in the Bible.
- **KJV only.** She reads the King James text whichever translation the reader is set to. About twenty
  verses in `data/scrolls/` have a translators' margin note run onto the end; she shows the verse alone.

## Voice

Voice 1 is the only voice she will use. Until it is connected she writes, and says why. The browser's
own speaking voices are never used in its place. To connect it:

```js
window.__ARIEL.connectVoice({ id: 'voice-1', speak: async (text, { signal }) => { /* resolves when the sound has finished */ } });
```

The adapter must not carry a key, and the page's Content-Security-Policy must allow the address it calls.

## Files

| File | Job |
|---|---|
| `src/ariel/ariel.*.js` | Front door. Loads nothing until the learner is inside the city. |
| `src/ariel/panel.*.js` | Presence: the pearl, the leaves and the sheet, Passages, chats, modes |
| `src/ariel/samples.*.js` | **The sample answers.** Review this one for doctrine and tone. |
| `src/ariel/verify.*.js` | The citation check. No DOM, tested in Node. |
| `src/ariel/chats.*.js` | Saved chats. No DOM, tested in Node. |
| `src/ariel/voice.*.js` | Voice 1 adapter out, browser speech recognition in |
| `src/ariel/pearl.*.js` | The pearl's shader. Stops completely when hidden. |
| `src/ariel/chat.*.js` | Greetings, small talk, questions about herself, and how she declines |
| `src/ariel/tutor.*.js` | Understanding, tutoring flow, learner model. No DOM, tested in Node. |
| `src/ariel/lessons.*.js` | **Every word she teaches.** Review this one for doctrine and tone. |
| `src/ariel/bible.*.js` | References and passages, read from `data/scrolls/` |
| `src/ariel/city.*.js` | The only file that touches city APIs |
| `styles/ariel.*.css` | Her styles |

After editing any of them:

```bash
node tools/stamp-ariel.mjs
```

```bash
node --test tools/test-ariel.mjs
```

## Privacy

Progress (`nj.ariel.v1`) and chats (`nj.ariel.chats.v1`) are kept in `localStorage` and sent nowhere.
Speech recognition belongs to the browser. Some browsers, Chrome among them, use their own online
service for it, and she says so the first time the microphone is used.

## Known limits

- She is **not** connected to an AI model. She handles her samples, small talk, lessons, places,
  people, common themes and any Bible reference. An unusual remark gets a kind but general reply.
- Notes on Hebrew and Greek words are marked, and are not covered by the KJV check.
- Speech recognition is missing in some browsers, Firefox among them. The microphone is not offered there.
