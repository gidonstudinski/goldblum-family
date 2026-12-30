# Website

- Repository: `gidonstudinski/goldblum-family` (GitHub).
- Live: https://gidonstudinski.github.io/goldblum-family/
- This is the only site maintained. The earlier internal page was retired on 21 Dec 2026.
- Deployment: GitHub Pages from `main` through `.github/workflows/pages.yml`. About 1.5 to 2 minutes from merge to live.
- A private preview app exists for Gidon; it is sign-in gated.

## Status on 30 Dec 2026

- `main`: merge of PR #5, commit `33f7b03`. **Live site is v5** (checked 30 Dec 2026, 13:26 Israel time: the Versions page lists v1 to v5).
- PRs #1 to #5 merged.
- **PR #6 is open and not merged.** Mergeable, clean. Branch `cursor/expand-family-tree-54c7`, head `094bd59`. It changes `src/kit.jsx`, `src/page.tsx` and `src/styles.css`. It adds the Studinski and Gerber lines to the Family tree page. After the layout problem in "The two halves meet" was flagged, Gidon said "Fix", and the fix was pushed as `094bd59` on 28 Dec 2026, 15:07 Israel time. It awaits Gidon's review and merge.

## Versions

| Version | Date | Content |
|---|---|---|
| v1 | 6 Dec 2026 | First publication of the bilingual site |
| v2 | 10 Dec 2026 | Tzvi's birth date 23 September 1923 |
| v3 | 21 Dec 2026 | Sosnowiec wartime records, 1940 letter translation, Versions page |
| v4 | 21 Dec 2026 | Visual redesign, documents library, map |
| v5 | 21 Dec 2026 | Map navigation and in-page section links |
| v6 | 27–28 Dec 2026 | Paternal lines in the tree (PR #6, not merged) |

Rules: site version = PR number. Every PR and every later change to it updates the Versions page in English (`/en/sources/versions/`) and Hebrew (`/he/sources/versions/`).

## Structure

- `src/page.tsx`: text, family tree (`PEOPLE`), timeline, records, document captions, `VERSIONS`. Both languages.
- `src/story.jsx`: map, place links (`PLACE_LINKS`), document spread.
- `src/route.js`: tabs home, tzvi, rachel, tree, timeline, map, sources.
- `src/nav.js`: hash scrolling.
- `src/kit.jsx`, `src/styles.css`, `src/photos.jsx`.
- `images/`: scans. `family-photos/photos.json`: family photos, empty.
- Reader-facing strings are pairs `["English", "עברית"]`.
- Build: `npm run build` writes `dist/`.

Pages: `/en/`, `/he/`, and under each language `tzvi/`, `tzvi/words/`, `tzvi/family/`, `rachel/`, `rachel/family/`, `rachel/town/`, `tree/`, `timeline/`, `map/`, `sources/`, `sources/docs/`, `sources/differ/`, `sources/todo/`, `sources/versions/`.

## Design

Gidon chose palette 1, **Deep Slate & Cool Stone**: canvas `#f4f6f8`, cards `#ffffff`, borders `#d9e0e8`, ink `#162130`, muted `#4b5b6e`, hero `#182638`, hero text `#f5f8fb`, hero muted `#c2cfdd`, accent `#365f8a`, hero accent `#8cb4dc`, pill `#e7eff7` / `#c5d7ea`. Fonts: Literata and Source Sans 3.

The older design-language document ([originals/notes/design-language.md](originals/notes/design-language.md), 5 Dec 2026) describes the earlier internal page and its sienna/teal branch colours. It is superseded for the site's palette by the redesign in v4, but its rules on tone, evidence labels and not fabricating still apply.

Content rules: never fabricate; label evidence; no contact details of living people.

## Known issues

1. **Płocka map link.** `src/story.jsx` line 67, on both `main` and PR #6: `plocka: [{ label: ["Płocka Street, Lipno", "רחוב פלוצקה, ליפנו"], query: "Płocka Street, Lipno, Poland" }]`. Lipno no longer has a Płocka Street; prewar Płocka is today's **Józefa Piłsudskiego** (Fotopolska: "Dawniej: Płocka"). A search for Płocka can land on streets of that name in nearby towns. **Live on v5** and unchanged in PR #6. A fix was offered on 21 Dec 2026 and not accepted.
2. **Goldblum branch connectors (reported).** In a screenshot of PR #6's English Goldblum branch, "Mother's parents" (Hershkorn) sits on the left above Aharon, and "Father's father, unnamed" sits on the right above Bela Malka, so the short connectors point to the wrong spouse.
   - Checked on the current PR #6 head `094bd59`: the code lists "Father's father, unnamed" first, then "Mother's parents" (`src/page.tsx` lines 1826–1827), above the parents row `["aharon", "bela"]`.
   - A local build of that head, rendered at desktop width: **English** shows Father's father on the left above Aharon and Mother's parents on the right above Bela Malka. **Hebrew** (right to left) shows אבי האב on the right above אהרן and הורי האם on the left above בלה מלכה.
   - **Verdict:** the swap is real in the supplied screenshot, but it is **not present in the current PR #6 head**, in either language. The screenshot was presumably taken before the 28 Dec layout fix, or from another rendering; that is not established. It is **not live**, because PR #6 is unmerged and v5 has the older tree without these boxes. Nothing was changed.
3. **Marriage date not on the site.** Neither `main` nor PR #6 mentions the civil marriage of 26.3.1949. The timeline still says "when they married, is still open; no marriage record has been found."
4. **Rachel's birth entry.** The timeline says the 1923 date "is the only record of her birth date found so far", although the 1943 list gives 1920 (recorded on "Where sources differ").
5. **Malka's label.** Live v5 still says "Possibly Rachel's mother" in places; PR #6 labels her Rachel's mother.
6. Earlier issues fixed in v4/v5: map link needing a refresh, internal links losing their section, route numbering, timeline date column, documents hard to find, map not opening on all stations.
