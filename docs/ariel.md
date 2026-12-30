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
| Move | Drag the pearl, or the panel's top edge. Mouse, touch, or arrow keys. The pearl and the panel each remember their own place, as a fraction of the screen, so they survive resizing. |
| Hide | One tap. She flies to her seat in the top bar and nothing is left over the city. Call her back from the seat, the Sanctuary Menu, or `R`. Dropping her on the seat also works. `Hide UI` hides her too. |
| Talk | Tap the microphone or press `K`. She stops speaking the moment you do. After she asks something she listens again, if you were talking. |
| Write | Everything works in writing, with or without a voice. |
| Teach | Twelve lessons: notice, read, answer, connect, reflect. A wrong answer gets a hint, then an explanation. Three depths, adjusted as you answer. Missed lessons come back as a review question. Reflections can be kept in the reader's own study journal. |
| Know where you are | She reads the city's own wayfinding: gate, hall, terrace, harbor city, what you are facing, and the chapter open in the reader. |

## Files

| File | Job |
|---|---|
| `src/ariel/ariel.*.js` | Front door. Loads nothing until the learner is inside the city. |
| `src/ariel/panel.*.js` | Presence: moving, hiding, states, conversation view |
| `src/ariel/pearl.*.js` | The pearl's shader. Stops completely when hidden. |
| `src/ariel/voice.*.js` | Browser speech in and out |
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

Progress is kept in `localStorage` (`nj.ariel.v1`) and sent nowhere. Speech recognition
belongs to the browser. Some browsers, Chrome among them, use their own online service for
it, and she says so the first time the microphone is used.

## Known limits

- Her answers are written ahead of time; she is **not** connected to an AI model. She handles
  small talk, her lessons, places, people, common themes and any Bible reference. She cannot
  reason freely about anything else, so an unusual remark gets a kind but general reply.
- Her voice is whichever one the learner's device provides, so it varies.
- Speech recognition is missing in some browsers, Firefox among them. The microphone is
  not offered there.
