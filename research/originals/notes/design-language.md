# Design language: Goldblum family history pages

Last updated 5 Dec 2026 (Asia/Jerusalem). This is the reference for the family history pages. All reader-facing content now lives in ONE bilingual canvas, the main page (https://cursor.com/canvas/store-f056679e-ccaf-4681-9b27-a1f0df5b5b0a/f8b97318-3ca7-4726-bb82-2d43f2da7747), with tabs for Home, Tzvi, Rachel, Family tree, Timeline and Sources. Sharing works per page, so only that page needs sharing. The older separate pages are kept as working copies with a note pointing to the main page. This Design language page is internal.

## 1. Purpose and tone
- These pages record a family, most of whom were murdered in the Holocaust. They should be dignified, warm, and calm. They should not be dramatic.
- Never fabricate. Tie every fact to a source and label how sure it is. Flag differences between sources gently, as "noted, not resolved".
- Write plain, short sentences in the past tense. Name people by name and do not reduce them to numbers.
- Use colour only where it carries meaning. Leave the rest to the kit's neutral look.
- Do not include personal contact details for living people.

## 2. Palette (hex values and meaning)
Colour sits on data marks only: card borders, dots, chips, route stops and timeline nodes. Text always stays in the theme's neutral tokens (`t.text.primary/secondary/tertiary`), so the pages read in both light and dark mode. Tinted fills use the hex value plus an alpha suffix: `0D`–`16` for a panel wash, `24` for a badge, `38`–`40` for a selected item.

### Family branches
| Token | Hex | Meaning |
|---|---|---|
| goldblum | #A8642A | Sienna: Tzvi's Goldblum family (Lipno). Also the accent for the current page in the nav. |
| hershkorn | #C9925A | Light sienna: Bela's Hershkorn family, and "Tzvi's family" tags on the timeline. |
| guterman | #3F7A8C | Slate teal: Rachel's Guterman family (Sosnowiec). |
| gutermanLight | #6FA3B3 | Light teal: "Rachel's family" tags on the timeline. |
| next | #C9A227 | Gold: the next generation (their daughters Bela and Avivit, and grandson Gidon). |

### Fate
| Token | Hex | Meaning |
|---|---|---|
| survived | #2F7D4F | Green: survived; liberation. |
| murdered | #8E3B46 | Burgundy: murdered. Also camps on route strips, and the ring on a timeline node that marks a death. |
| unknown | #8C8577 | Warm gray, drawn hollow: fate not recorded, or path not known. |

### Evidence (an indigo scale, plus plum for the memoir)
| Token | Hex | Meaning | Drawing |
|---|---|---|---|
| confirmed | #4B3F8F | Deep indigo: in a matching record | Solid |
| probable | #7C6FC0 | Mid indigo: strongly suggested | Solid |
| memoir | #A0527F | Plum: Tzvi's 1988 memoir | Solid |
| possible | #9A93B8 | Pale indigo: inference | Dashed and hollow |
| pending | #8C8577 | Warm gray: not yet opened | Dashed and hollow |
| context | #6E8B74 | Sage: town history, not family records | Solid; hollow node on the timeline |
| family | #3D8B7A | Teal green: family account (what the family told us, e.g. Gidon, 5 Dec 2026), not yet in a record | Solid |

### Route phases
| Phase | Hex |
|---|---|
| Home | #A8642A (sienna) or #3F7A8C (teal) for Rachel |
| Ghetto and forced labour | #B8873A (ochre) |
| Camps | #8E3B46 (burgundy) |
| Liberation and after the war | #2F7D4F (green) |
| Israel, new life | #3E6E9E (blue) |
| Unknown | #8C8577, dashed |

Rule: shape backs up colour wherever it matters. Possible and pending are dashed or hollow, deaths get a ring, and every badge carries a text label. That way the meaning survives without colour.

## 3. Typography, spacing and layout
- Fonts come only from theme tokens: `t.font.heading3` for card titles, `body1` for event titles, `body2` for card text, `label` for nav and chips, and `caption` for badges, sources and meta. Never hardcode a font family.
- Weight: 600 for names and titles; regular for everything else. No italics, and no bold inside sentences.
- Radii: 999 for pills and badges, 10–12 for small cards, 16 for panels.
- Spacing: 6–8 px between chips, 10–16 px between cards, and 12–20 px of padding inside panels.
- Width: person pages, the hub and the design page use `column`. The tree, timeline and sources pages use `wide`.
- Every row of chips, pills or buttons uses `flex-wrap: wrap`. Grids use `repeat(auto-fit, minmax(240–300px, 1fr))` so they collapse to one column on a phone.
- A long page (six sections or more) opens with a TableOfContents.

## 4. Components
- **Nav** (older separate pages; the main page uses in-page tabs instead): a wrapping row of pill links to all seven pages, placed at the top and bottom of every page. The current page is a sienna-tinted pill (`#A8642A26` with a sienna border) and is not a link. The others have a 1 px default border. Links open in a new tab (`target="_blank" rel="noreferrer"`).
- **Hero card**: the opening card on a person page. It has a 6 px left border in the branch colour and a branch wash. It shows the name in `heading3` with the Hebrew name in RTL beside it, a line of name variants, then a fate pill and evidence badges. Kit Properties with the key facts follow it.
- **Person card** (tree): a button with a 5 px left border in the active colour mode, a tinted background, a fate dot, the name, and a one-line summary such as "b. 1921 · Auschwitz 1942". The outline is dashed for possible relationships. When selected, it gets a 2 px border, a stronger tint and a soft ring. Clicking it fills the details section: Properties, a BulletList of facts, and LinkCards of records.
- **Record chip / link**: a source link in caption size and accent colour, labelled by archive and ID, for example "Yad Vashem Page of Testimony 490411". Lists of sources use kit LinkCards with `title`, `site` and `href`.
- **Status badge**: a pill with a 7 px dot, text in `t.text.primary`, a `col+"24"` fill and a 1 px border. Possible and pending are dashed and hollow. The label defaults to Confirmed, Probable, Per memoir, Possible, Pending or History, and can be overridden, for example "Weak lead".
- **Fate pill**: like a badge, in survived green or murdered burgundy.
- **Family tree**: three panels (Goldblum, Guterman, After the war), each with a 4 px top border in the branch colour. Generations are connected by 2 px vertical lines (`t.border.strong`), and children sit under a 2 px top rule. A "married" or "possibly with" joiner in caption text sits between spouses. A Segmented control recolours the tree by fate, by evidence or by branch, and a legend shows the current mode.
- **Route strip**: numbered or dotted stop pills joined by arrows, coloured by phase. Selecting a stop filters the timeline or shows a detail card with a 5 px top border in the phase colour, the points, and sources. Previous and Next buttons step through the stops.
- **Timeline**: a three-column grid with the date (right-aligned label), a node and spine, and an event card. The node is filled in the colour of the person it concerns, hollow for history, and ringed in burgundy for a death. The card has a 3 px left border, a wash, a title, detail text, an evidence badge, people tags, clickable place chips, and a sources line. Filters are a Select for person, a Select for place, a Toggle for town history, and Reset, with an "N of M events" count.
- **Difference card**: a topic title, then two columns of claims, indigo-ruled for the record and plum-ruled for the memoir or other source, and an optional caption note.
- **Records table**: a kit Table filtered by a Segmented control for family and Selects for type and status, with a family colour square and a status badge in each row.

## 5. Iconography
- There are no emoji, logos or pictorial icons. Meaning comes from shape:
  - a filled dot is a known state; a hollow dot is unknown, history or pending
  - a dashed outline is possible or pending
  - a burgundy ring marks a death on the timeline
  - → joins route stops
  - · separates items inside a line
- Kit Button icons only where the kit offers them (for example `refresh` on Reset).

## 6. Labelling conventions
- **Evidence words**, always shown on a badge or next to the fact:
  - Confirmed: in a matching record, or filed by the person concerned.
  - Probable: strongly suggested but not stated.
  - Per memoir: from Tzvi's 1988 memoir.
  - Possible: an inference; write "(inference)" in the text.
  - Pending: not yet opened.
  - History: town context, not family records.
  - Family account: told by the family, not yet in a record. A fact with no web source shows "Source: family account (Gidon Studinski, 5 Dec 2026)".
- **Sources**: name the archive and the ID, e.g. "Yad Vashem Page of Testimony 987797". Information read in a browser session and relayed must say so.
- **Transliterations**: use the family's form first, then variants in parentheses on first mention. Examples: Tzvi Hirsh (Henek), with the record forms Zvi, Hersh, Hersz and Henick; Rachel (Rakhel); Bolek (Bulek); Nikha (Nekha, Nakhche); Malka (Malca); Guterman (Guttman, Gutterman). Keep Polish diacritics (Piotrków, Chrzanów, Środula, Będzin, Włocławek). Give the Yiddish town name once (Sosnowiec, in Yiddish Sosnovitz).
- **Hebrew**: wrap Hebrew in `<span dir="rtl" lang="he">` so it renders right-to-left inside left-to-right text. Never mix Latin text into the same span.
- **Dates**: day month year ("23 Oct 1923"). Show ranges with an en dash ("14–21 Oct 1942"), and write "Date not known" rather than guessing. Page timestamps give the zone: "Last updated 5 Dec 2026 (Asia/Jerusalem)".
- **Differences**: present both claims side by side with their sources. Add an explanation only when a source supports one; otherwise mark it as an inference.

## 7. Accessibility
- Neutral theme text on every surface, so contrast holds in light and dark mode. Colour is used only on marks and tints.
- Never rely on colour alone. Every coloured mark also has a text label, a dash or hollow pattern, or a ring.
- Interactive cards and stops are real `<button>`s with `aria-pressed` for the selected state, and stay reachable by keyboard.
- Hebrew is marked with `lang="he"` and `dir="rtl"`.
- Rows wrap, so nothing is cut off on a 360 px phone column. There are no fixed pixel widths.
- External links open in a new tab, with `rel="noreferrer"`.

## 8. Single page, bilingual and right-to-left
- **Structure**: everything a reader sees is in the main page canvas. Sections are tabs (wrapping pill buttons at the top and bottom, current tab in the sienna current-page style). Long tabs split further with a Segmented control (Tzvi: Life & route / Testimony & memoir / Family & records; Rachel: About her / Her family / Sosnowiec in the war; Sources: Records / Where sources differ / To do & questions), so no view is a long scroll.
- **Language switch**: a Segmented control "Language · שפה" (English / עברית) at the very top, default English. The reader decides. It drives every tab, label, legend, table header, filter and button.
- **Copy as pairs**: every reader-facing string is `type B = [string, string]` (English, Hebrew), read through `x(b)`. Data rows (PEOPLE, EVENTS, RECS, differences, questions) hold B values, never a single-language string.
- **RTL**: in Hebrew a `useEffect` sets `document.documentElement.dir = "rtl"` and `lang = "he"`; custom containers get `dir={dir}`. Use logical CSS only (`borderInlineStart`, `paddingInlineStart`, `marginInlineStart`, `textAlign: "start"/"end"`), never left/right. Route arrows flip → to ←. The kit has no dir prop; kit components (Table, Properties, Segmented) follow the document direction as far as they can, so check by eye after changes.
- **Hebrew evidence labels**: מאומת (Confirmed), סביר (Probable), לפי הזיכרונות (Per memoir), אפשרי (Possible), ממתין לבדיקה (Pending), רקע היסטורי (History). Same colours and shapes in both languages.
- **Hebrew names and places**: צבי הירש (הנק) גולדבלום, רחל גולדבלום לבית גוטרמן, ליפנו, סוסנוביץ, פיוטרקוב טריבונלסקי, אוסטרובייץ, אושוויץ-בירקנאו, בוכנוולד, נורדהאוזן, טרבלינקה, חז'נוב.
- **Transliteration**: names known only from Latin-letter records get our own Hebrew spelling, and the page says so; where no confident form exists keep the Latin form (e.g. Rysza, Lajele).
- **Memoir quotes**: in Hebrew, quote Tzvi's original words from the Hebrew text of "פרקי אימה", ספר ליפנו (1988) (source text on the box: /workspace/goldblum/ct.txt). Anything without a Hebrew original is our translation and is labelled as such.
- **Archive titles and IDs** stay as the archive writes them; only the surrounding description is translated.
- **No language in links**: the kit cannot read the language from a URL, so every visitor starts in English and switches with one click.
- **Parity**: facts, links and evidence labels must be identical in both languages. Change both halves of a pair in the same edit.

## 9. Images and documents

Scans of records are shown on the main page itself: a Documents gallery in the Sources tab, small thumbnails on the person and timeline cards they belong to, and one viewer that enlarges any of them.

- **Uploading:** one asset per distinct scan, uploaded to the main page with WriteCanvasAsset. Short lower-case names: `pot-<person>-<year>` (Page of Testimony, e.g. pot-yosef-1999), `bw-<card>` (Buchenwald cards), `dp-<person>-front/back` (refugee cards), `list-<place>-<number>` (printed lists). Ratio comes from the upload's dimensions.
- **No resizing:** upload at full size; the store makes smaller renditions itself, and full size keeps handwriting legible. Limit 20 assets per page, 5 MB each; 18 used as of 5 Dec 2026.
- **Asset references** must be full string literals (`asset:<file name>`); a reference built by joining strings fails the page check.
- **Dedupe:** compare files by checksum. When Yad Vashem shows one scan under several record numbers, upload it once and name the other numbers in its source link.
- **Privacy:** cover street addresses, apartment numbers, postcodes and phone numbers with a flat gray box before uploading; leave the town visible; say so in the caption. Archive scans with no contact details are unchanged.
- **Data:** one `DOCS` entry per scan (id, src, ratio, family, PEOPLE ids it concerns, kind, title, short label, filed by and date, caption, source link), both languages for every text.
- **Captions:** what it is, who filed or issued it, the date, and an exact transcription of key lines in quotes with a translation in brackets. Illegible words are called illegible, never guessed. One sentence of evidence reasoning when matched to a person by inference.
- **Thumbnails:** wrapping grid of buttons, 4/5 frame with the scan fitted inside (contain), short label, family-coloured top border (sienna Goldblum, teal Guterman) and light wash. Person cards show docs whose PEOPLE ids include that person; timeline events use `EV_DOCS` keyed by the English event title; route stops use `STOP_DOCS`.
- **Viewer:** a Section under the top tab bar with Close, Previous, Next, the scan at its true ratio (up to 860 px wide), caption and a LinkCard to the source. Close returns the reader to where they were. No fixed overlay (it does not reach the screen in the phone app).
- **Gallery:** Segmented filter (All, Tzvi, Goldblum family, Rachel, Guterman family) with counts, then cards with scan, title, filed-by line, family and kind chips, and source link.
- **Personal photos:** a photograph of a person goes first on that person's card and in the gallery, same caption rules. None of the records found so far carries a photograph.
- **Adding a scan:** check for duplicates, cover contact details, upload, add a DOCS entry, and add it to EV_DOCS or STOP_DOCS where an event or route stop should show it.

## 10. How to add people and records
All data lives in the main page canvas. Give every new text both an English and a Hebrew value (B tuple).
1. **New record**: add a row to `RECS` (Sources tab) with title, href, family (`goldblum`/`guterman`/`context`), type, status (`read`/`open`/`weak`/`not`), and a short note in both languages. If it closes a to-do, tick it in the checklist and update the "as of" date.
2. **New person**: add an entry to `PEOPLE` (Family tree tab) with id, name (EN/HE), role, a one-line summary, branch, fate, fateText, evidence, facts and records. Place the id in the right generation row. Use a dashed card (`ev: "possible"`) until a record states the relationship.
3. **New event**: add it to `EVENTS` (Timeline tab) in date order, with `when`, `title`, `detail`, `who` tags, `places` keys (add a new place to `PLACES` if needed), evidence, sources, and `loss: true` for a death.
4. **Person tabs**: update the hero Properties, the family cards or table, and "Where the records differ" on the Tzvi or Rachel tab if the new record disagrees with another.
5. **Home tab**: update the "In memory" strip and the summary cards if needed, and bump the "Last updated" date.
6. **Never** add an unsourced fact. If something comes from the family's memory, label it "Family recollection" and say who remembers it.
