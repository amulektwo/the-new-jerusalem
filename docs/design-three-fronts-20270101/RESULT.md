# RESULT: NJ-THREE-FRONTS-CHECKPOINT-20270101
Status: KEEP (the look of each front), by Jason, Seat 0. Design only, branch only.
Rulings recorded: Courtyard House KEEP, Library KEEP, removal of old #0 held.

## Finished
Three new fronts for the kept Arcade House: peristyle (10 houses), vault (9), pavilion (7). The temple front (29 houses) is the one already kept. Twenty-four design pictures and a design page.

## Results, tested in place on the house
| Front | Version | Triangles, house and front | Limit | Same-plane in view | Floating in view | New front seen from behind | Result |
|---|---|---|---|---|---|---|---|
| peristyle | desktop | 117,495 | 120,000 | 0 | 0 | 0 of 492,348 sight lines | PASS |
| peristyle | tablet | 42,548 | 45,000 | 0 | 0 | 0 of 491,082 sight lines | PASS |
| peristyle | far | 1,763 | 2,500 | 0 | 0 | 0 of 490,181 sight lines | PASS |
| vault | desktop | 108,565 | 120,000 | 0 | 0 | 0 of 485,927 sight lines | PASS |
| vault | tablet | 39,794 | 45,000 | 0 | 0 | 0 of 484,680 sight lines | PASS |
| vault | far | 1,601 | 2,500 | 0 | 0 | 0 of 485,970 sight lines | PASS |
| pavilion | desktop | 114,115 | 120,000 | 0 | 0 | 0 of 480,705 sight lines | PASS |
| pavilion | tablet | 42,081 | 45,000 | 0 | 0 | 0 of 479,271 sight lines | PASS |
| pavilion | far | 1,727 | 2,500 | 0 | 0 | 0 of 477,253 sight lines | PASS |

## Kept house body: an older fault, FAIL, reported and not fixed
| Model | Sight lines that meet the kept body from behind |
|---|---|
| peristyle desktop | 1,850 of 492,348 (0.38%) |
| peristyle tablet | 2,277 of 491,082 (0.46%) |
| peristyle far | 36,099 of 490,181 (7.36%) |
| vault desktop | 1,913 of 485,927 (0.39%) |
| vault tablet | 2,308 of 484,680 (0.48%) |
| vault far | 35,034 of 485,970 (7.21%) |
| pavilion desktop | 2,085 of 480,705 (0.43%) |
| pavilion tablet | 2,470 of 479,271 (0.52%) |
| pavilion far | 36,939 of 477,253 (7.74%) |

- The same fault is in the kept files before any change: arcade_house_near 1,351 of 237,574 (0.57%), arcade_house_far 22,654 of 234,484 (9.66%). On the far version it is mostly the back gable, which faces the wrong way.
- Patching it in these models was tried and dropped, because the patches caused new faults. It needs one fix in the kept Arcade House files.

## Other checks
- Controls: a front gable turned the wrong way was caught on all nine models.
- Reach from the house center: peristyle 8.47 m, vault and pavilion 8.80 m. The temple front reaches 8.83 m.
- Door clearances: peristyle 2.95 m, vault 4.6 m, pavilion 3.9 m.
- Site fit, each house at its own scale: peristyle 9 of 10 on tablet and 8 of 10 on desktop (look at ring_112_55, ew_ave_48, ring_194_112); vault 9 of 9 and 8 of 9 (ring_194_104); pavilion 6 of 7 and 6 of 7 (ring_194_106).
- No words on these fronts, so no Scripture check was needed.

## Coverage
All nine versions through all tests. Every final picture looked at by eye.

## Limitations
- The kept body is the kept model with its temple porch taken off and its long roof cut level with the front wall. Nothing else in it was moved.
- The see-through test samples about 480,000 sight lines per model; it does not check every possible angle.
- Some same-plane spots remain sealed inside the stone, where no visitor can see them.
- Lighting is the design studio's, not the city's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No install, live, main, merge, spend, delete, GPU or removal. Old #0 stays. No secrets or addresses in these files. No statues, figures, faces or animals. River entry, rotunda, bell tower, House of Prayer names and old #26 and #27 were not touched.

## SHA-256
```
49e83db84cb80ce3a18e3b29e19dd16af158788e927da258e2fba4feb4f5d493  ./NJ-THREE-FRONTS-DESIGN.html
8e379204814b6dbae8b5bd532817b0673e87f4c20b13c9dc46b71708a0d765b3  ./models/body/body_desktop.npz
de832b97e23434f5ac2403e477fb5faa7b264778dc150a95b0cb078c55393e87  ./models/body/body_far.npz
f77ee14dabbd3f192a9266795ef7dc508ba5232caf1f2cc97ed3fa0b84dc1e11  ./models/body/body_tablet.npz
ef6eeb5cc9761fbf1e76c1fa2cfbcab7dc3ee3396c4e3b3837c91d62197f6e68  ./models/front-only/front_pavilion_desktop.npz
81a85ba41ff95847d235b05b5eee499b72692760b0f22fbd753b956d04975343  ./models/front-only/front_pavilion_far.npz
574e7c7afbc6ce68c5896ec956252697359560f76ffdf837ffaea5498e8c78bf  ./models/front-only/front_pavilion_tablet.npz
2c6239294381572f174adf36eda7cb0662359856588b9c23d8c4f24cf603488d  ./models/front-only/front_peristyle_desktop.npz
e056eb81c947c71dc185199ddd04aa9bd9aa363c48b91a40e6fad525e642bb2e  ./models/front-only/front_peristyle_far.npz
8308f75b274157d7fc52b3240924a7cc4698ff5526c7c6bf398dbc82c16a7695  ./models/front-only/front_peristyle_tablet.npz
157bb7010a103ad34131b2ca4e5fe5d46f00effe89c90e13892ef7d83a0851eb  ./models/front-only/front_vault_desktop.npz
4e58574ca13f15e9eb5cb1cf2ef2d5a617c8f1d42ff09a966b1fb1fd3749bd9c  ./models/front-only/front_vault_far.npz
47018a6c3d80a04011cf653190a7801e8e2ecd4d2be7d679a137abccfc69d78c  ./models/front-only/front_vault_tablet.npz
a82d27ec2dc5d2f9706ad1b16e5f256d9e59fbd13e47092cc731f44c576ee906  ./models/house-and-front/front_pavilion_desktop.npz
74d15ea19b247b5f7c283d72069981d5bd340c39fd03dbfed1e79455c3662d4d  ./models/house-and-front/front_pavilion_far.npz
dc36bac46144ecb4d24d2f0b1474c41aa83d37750d21a3817f3f9de07bdf4561  ./models/house-and-front/front_pavilion_tablet.npz
318d5d6fabca6f7b436b2115c01a1e008fa4f16f328e8bad513b4e84ff99bf9d  ./models/house-and-front/front_peristyle_desktop.npz
713aa43640d4f0334d4c5114dcde626f2f5f8a2c742c66f00d013d4e958b20c0  ./models/house-and-front/front_peristyle_far.npz
44dd245c6d2ba7d1b87f07411ff33b15d35cc65f401bc94e6f49fc4c919315cb  ./models/house-and-front/front_peristyle_tablet.npz
699fc4845e40a56df06cd196de4cfde299da160f3b40773c9da880774829f659  ./models/house-and-front/front_vault_desktop.npz
a568ebd2cd040842db3095fb9e76d731ada8f019f2451008f6a3b3daebad175f  ./models/house-and-front/front_vault_far.npz
6bd5f46ff3b220a4c3c7ea6a0027bf334d61e9332a72d9b1d990886ecc138dc7  ./models/house-and-front/front_vault_tablet.npz
```
Every other file: SHA256SUMS in docs/design-three-fronts-20270101/

## Far front door, fixed 2027-01-02
On Jason's order, the base band of the far version now stops at the front door. Far version only; the look is the same. Tests and pictures: docs/door-fix-20270102/RESULT.md. The design page still shows the earlier far picture.
