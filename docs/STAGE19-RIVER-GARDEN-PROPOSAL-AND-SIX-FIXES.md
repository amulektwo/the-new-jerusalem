# Stage 19: the River Garden, and six city fixes

Branch only: `claude/elegant-bell-v6f14i`, built on `feat/main-two-integration-20261228`. Nothing here is merged, staged or deployed.

## The proposal

**What.** Plant the River of Life. "On either side of the river, was there the tree of life, which bare twelve manner of
fruits" (Revelation 22:2; Ezekiel 47:12). Marble promenades on both banks, a gold-capped balustrade, lanterns, flower
beds, trailing garlands, and large fruit-bearing trees.

**Where.** The river between the Gate of Reuben and the Tree of Life. It is the first long view a visitor has inside the
city, and it was the plainest: two bare gold slabs beside the water.

**Why it raises the whole city.** Every main route crosses or faces this axis. Living green against pearl and gold gives
the eye a place to rest and leads it up to the Tree of Life.

**How it fits.** The city's own pearl, gold and violet; veined marble; no figures or creatures.

| Checkpoint | Scope | Effort (one working session each) | Main risk |
|---|---|---|---|
| **1 (built)** | Middle reach, z -58 to -170: 12 trees, 12 fruits, both promenades | done | - |
| 2 | The remaining reaches: z -184 to -225, -237 to -295, and south -18 to -44 | 1 | overlap with the court fountain and bridge landings |
| 3 | Night: lantern light on the water, darker night river, drifting petals | 1 | iPad frame time |
| 4 | Entry moments at each bridge, benches, Scripture stones | 1 | draw budget |

### Gates for every checkpoint

| Gate | Limit | Checkpoint 1 |
|---|---|---|
| Draw calls, iPad tier | 92 or fewer in every listed view | 90 highest of 12 views |
| Clear sight line from gate to Tree | 13 m or wider | 13.73 m |
| Added draws | 3 or fewer | +3 desktop, +2 iPad |
| Page and shader errors | none | none (Google Fonts are blocked in the test machine) |
| `verify-bible-purity` | PASS | PASS |
| Real iPad, Safari | walks without a reload | **not tested, needs Jason's iPad** |

## The six fixes

| # | Root cause | Fix |
|---|---|---|
| 1. Kimi's temple | The temple stands at z 757 to 900, behind the arrival point. No map, menu or HUD named it. | Listed in the Atlas as "Temple of Solomon - South Court"; the card flies there and the HUD names it. |
| 2. Sky | The new sky waited for a "fully loaded" signal, which an optional texture probe could block for ever; it then kept the old grey sky. On iPad the city also had almost no sky light, and the halo burned out. | The sky starts when its own parts exist; the probe no longer blocks; iPad gets real sky light; the halo is scaled for day, night and the change between them. |
| 3. Doors | Stage 17 moved 24 vault doors to open ground, clear of every wall, so they stood alone. | All 36 props are gone, the 12 at the island temples included. Every vault is entered at a real wall: a scroll tablet on the inner pier of its gate, the front of its hall, or an arch of its temple. Walk-up prompt, tap and E were tested on all 36. |
| 3b. Floating spires | District crowns were merged into the city mesh and stayed when their district was not loaded. | Crowns are drawn only while their district stands. |
| 4. Hanging court | The Throne Court is 25 m up and reaches past its platform. | A two-storey marble podium carries it to the street. |
| 5. Gate freeze | Lights were added after loading (Reuben library, north temple). three.js then rebuilds every lit material in one frame. A full-city footing scan also ran again and again. | Lights exist from the first frame; library materials are prepared before it shows; footings are precomputed. |
| 6. Ariel | Ten equal boxes, list cut off. | One clear main action, two secondary, a readable question list. |

### Freeze measurement

Fresh load of each build, 60 s to settle, then three walks out and back through the gate (30 frames each), iPad tier at
480 x 330 on a software renderer. Times are for comparison only; a real iPad is much faster.

| | Before | After |
|---|---|---|
| Worst main-thread time, walk 1 | 9,870 ms at z 18 | 490 ms |
| Worst main-thread time, walks 2 and 3 | 1,210 / 1,117 ms | 701 / 464 ms |
| Median main-thread time per frame | about 200 ms | 12 ms |
| Worst finished frame, walk 1 | 14,609 ms | 1,915 ms |
| First frame after loading | 14,709 ms | 4,867 ms |
| Visible point lights during the walk | 10, then 11 | 11 throughout |

This was measured before the last halo change, the wall tablets and the Sapphire Court clearing. Light count is unchanged by them; the walk itself was not timed again.

## Not proven here

- Safari on a real iPad, including the known memory reloads.
- The brand fonts (blocked on the test machine, so pictures show fallback fonts).

## Decisions for Jason

1. Is "Kimi's temple" the South Court temple? If another was meant, say which.
2. Green trees on the river: Stage 15.3 removed small street trees. Keep these large ones?
3. Which building for the Sapphire Court? See `sapphire-court/PLAN.md`.
