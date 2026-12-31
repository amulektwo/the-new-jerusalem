# Temple Voyages

Sixteen guided voyages, inside and out, in the city's own Voyages menu.

| Voyage | Inside |
|---|---|
| Temple of Solomon, South Court | Yes |
| Temple of Solomon, North Court | Yes |
| The Twelve Gates and Foundations (grand tour) | Outside the wall by design |
| Hall of the Sapphire Pavement | Yes |
| Twelve Temples, each "Temple of the Most High God, dedicated by" its tribe | Yes, the shared hall in each tribe's own stone |

## How it works

- One add-on, `src/temple-voyages.*.js`, installed by one line in the entry file. It adds no meshes, lights or draws.
- It runs on the existing voyage engine (`src/tours.*.js`) and caption bar.
- Routes are written in each building's own frame, so a route moves with its building.
- Buildings that load on approach are waited for behind a pearl veil. If one cannot open within two minutes, the visitor is returned to where they stood.
- A voyage that ends over water sets the visitor down at the front of the building just seen.
- The camera never looks back out of a temple door from inside: that would bring the whole city into view and break the draw limit.
- On voyages outside the walls, a few pieces hidden behind the wall are rested by render layer and restored when the voyage ends.
- Menu pictures are two sheets, `assets/temple-voyages-day.*.webp` and `assets/temple-voyages-night.*.webp`, four across in the order of the voyages. They follow the city's day and night setting. Seven temples are dim outside at night, so their night pictures show the hall.

## Check it

`node tools/verify-temple-voyages.mjs` compares every caption with `data/scrolls`, word for word, and checks that both picture sheets exist.

## Draws, desktop, counting parts the city's limiter hides (limit 92)

| Voyage | Worst |
|---|---|
| Twelve Gates and Foundations | 89 |
| Hall of the Sapphire Pavement | 77 |
| Twelve Temples | 50 |
| Temple of Solomon, North Court | 48 |
| Temple of Solomon, South Court | 42 |
