# Checking the elective browser

Run from the repository root with Node and Bun on `PATH` (tested with Node 26.15.1 and Bun 1.4.4). The lockfile pins TLA-ts 0.0.22. The browser tests start their own production server on 127.0.0.1:3216 and block third-party requests.

```sh
bun install --frozen-lockfile --ignore-scripts
bun run verify -continue
bunx playwright install chromium  # or set CHROMIUM_PATH to an installed Chromium
bun run build && bun run test
```

`verify` runs `tla verification/*.tla.ts -strictThrows -noTE -frame`. Inspect the printed action domains, invariants, skipped-export notices and queue sizes as well as the exit status. `-continue` enumerates further failing states, including continuations of earlier failures. Omit it for the first failure per file.

To reproduce the failures, run `git worktree add --detach ../electives-before a6f7f4386cbd22c688a9f1742787bde0e4ca26b7` and run the same commands in that directory. Expect exit 12 from the checker and 11 failed tests there. At the fix, both exit 0. Only the imports change in the six `.tla.ts` files. The tests are identical.

## What the models check

The baseline uses the original page and components. Its only application change is JSON import attributes so TLA-ts can load the same records as Next. TLA-ts could not compile the StyleX import in `page.tsx` directly. The baseline's `verification/ui.ts` models each handler and its settled effects as one action. It uses a unique subject row for the selected code. The fixed models call the same `src/lib/browse.ts` reducer and `src/lib/data.ts` helpers that React calls. Playwright checks the actual event wiring separately.

| Model | Finite inputs and properties | Failing states before | Distinct states before → after |
| --- | --- | ---: | ---: |
| Catalog | All 56 rows: unique codes, category and minor flags, lookup source, mapping, title or fallback | 0 | 56 → 56 |
| Cards | Four categories × Minor off/on: regular count plus displayed minor addend equals list size | 2 | 8 → 8 |
| Lookup | Two APIs × five unknown strings, including the empty string and inherited property names | 6 | 10 → 10 |
| Navigation | Two categories, Minor, desktop/mobile selection, search, Back and Back to list: list/search eligibility and selected row visibility | 2 | 22 → 20 |
| Ranking | Category, search to either category, Back, Minor and adjacent moves at indices 0–2 with offsets ±1: visible order equals an independent slot permutation | 88 | 156 → 70 |
| Search | Ten query strings × both Minor modes over the catalog: first ten defaults, code, title, content, eligibility and no match | 6 | 20 → 20 |

Navigation and ranking use `fixture.ts`: ICT 4401, PHY 4401, CRA 4401 (minor-only) and ICT 4402. Indices are zero-based. A rank lasts until reload. Moving swaps visible neighbors and leaves hidden slots in place. Search uses catalog order. Query and Minor are independent search inputs: repeat the same query after changing modes. Each search finishes with zero states queued. The smaller fixed graphs no longer contain stale selections or divergent rankings.

## Reading the counterexamples

The checker prints generated `ProgramCode` positions. Map the action names to these **baseline** sources under `src/` instead:

| Invariant | Steps and result | Source |
| --- | --- | --- |
| `cardAddendsMatchList` | 1. `toggleMinor`. PE1 showed 12 +5M for 12 rows, PE2 11 +4M for 11. Both regular counts are 7. | `components/SubjectTypeSelector.tsx:22-31,44-51`; `lib/data.ts:125-149` |
| `unknownTypeKeepsName` | 1. Call `getSubjectTypeInfo` with `constructor`, `toString` or `__proto__`. Each returned an inherited value instead of the requested label. | `lib/data.ts:268-296` |
| `unknownCourseIsMissing` | 1. Call `getCurriculum` with any of the same keys. Each returned an external course without links. These are API inputs, not catalog rows. | `lib/data.ts:176-192,249-264` |
| `selectionIsVisible` | 1. Enable Minor. 2. `search(2)` selects CRA 4401. 3. Disable Minor. The course disappeared from the list but stayed selected. Also reachable via PE1 → enable → `select(2,FALSE)` → disable. | `app/page.tsx:37-54,82-99,175-189` |
| `rankChangesOnlyOnMove` | 1. Open PE1. 2. `move(1,-1)` puts PHY above ICT. 3. `toggleMinor` or `search(0)` restores ICT first. Back → reopen also loses the ranking in Chromium. | `components/SubjectSidebar.tsx:24-44`; `app/page.tsx:37-48,56-94` |
| `matchesVisibleContent` | 1. Search for `" ict 4401 "`, `Martingales` or `Static probabilities` in either mode. Padding hid ICT 4401; the two combined descriptions did not match MAT 5306. | `components/SearchDialog.tsx:40-60`; `data/speculative.json:55-83` |

The input also advertised Enter to select, but typing `4401` and pressing Enter left the dialog open (`SearchDialog.tsx:98-105,175-179`). This is a browser regression, not a TLA-ts finding.

These are bounded safety checks. They do not prove liveness, React scheduling, layout, arbitrary strings, all permutations of 56 rows, external link availability or the academic accuracy of the source records. The browser checks use Chromium viewports, not physical devices.
