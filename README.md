# The Goldblum family

A public, bilingual family-history site for Tzvi Hirsh (Henek) Goldblum of Lipno (1923–2007) and Rachel (Rachela) Goldblum, née Guterman, of Sosnowiec (born 1923).

The site is static. It records what the sources say, and it says how sure each fact is. It does not add facts that are not already in the source text.

Published with GitHub Pages from the `main` branch:

https://gidonstudinski.github.io/goldblum-family/

Research notes and source materials for continuing the work are in [`research/README.md`](research/README.md). Those files stay in the repository and are not part of the published site.

## Pages

The home page links to every section. English and Hebrew each have their own URL, so a link can be shared in one language.

| Section | English | Hebrew |
|---|---|---|
| Home | `/en/` | `/he/` |
| Tzvi | `/en/tzvi/` | `/he/tzvi/` |
| Testimony and memoir | `/en/tzvi/words/` | `/he/tzvi/words/` |
| Tzvi’s family and records | `/en/tzvi/family/` | `/he/tzvi/family/` |
| Rachel | `/en/rachel/` | `/he/rachel/` |
| Her family | `/en/rachel/family/` | `/he/rachel/family/` |
| Sosnowiec in the war | `/en/rachel/town/` | `/he/rachel/town/` |
| Family tree | `/en/tree/` | `/he/tree/` |
| Timeline | `/en/timeline/` | `/he/timeline/` |
| Sources | `/en/sources/` | `/he/sources/` |
| Documents | `/en/sources/docs/` | `/he/sources/docs/` |
| Where sources differ | `/en/sources/differ/` | `/he/sources/differ/` |
| To do and questions | `/en/sources/todo/` | `/he/sources/todo/` |
| Versions | `/en/sources/versions/` | `/he/sources/versions/` |

The address above is the path after the site root. On GitHub Pages the full English home page is `https://gidonstudinski.github.io/goldblum-family/en/`.

Hebrew pages are right to left (`dir="rtl"`, `lang="he"`). The **English / עברית** control is at the top of every page. The choice is remembered in the browser. Opening the site root uses that choice; a shared `/en/` or `/he/` link stays in the language of the link.

## How the files fit together

- `src/page.tsx` holds the text, the family tree, the timeline, the records and the document captions, in both languages.
- `src/kit.jsx`, `src/styles.css` and `src/photos.jsx` are the layout: type, colour, the document lightbox and the family-photo gallery.
- `images/` holds the archival scans and Tzvi’s portrait, at full size.
- `family-photos/photos.json` is the list of family photographs. It starts empty, so that section is hidden.
- `research/` holds the research notes and source materials. Start at `research/README.md`. The site build does not copy this folder into `dist/`.
- `npm run build` writes the finished site to `dist/`. The build makes a smaller image for the page, a thumbnail, and keeps the original for download.

## Editing the text

Reader-facing sentences are pairs. The first string is English and the second is Hebrew:

```tsx
["Born 23 Sep 1923 in Lipno, Poland.", "נולד ב־23 בספטמבר 1923 בליפנו, פולין."]
```

Change both halves in the same edit, in `src/page.tsx`. Archive titles and record numbers stay as the archive writes them. Only the sentence around them is translated.

Evidence labels, and the colours that go with them:

| English | Hebrew | Meaning |
|---|---|---|
| Confirmed | מאומת | In a matching record, or filed by the person concerned |
| Probable | סביר | Strongly suggested, not stated outright |
| Per memoir or testimony | לפי הזיכרונות או העדות | Tzvi’s 1988 memoir or his 2006 testimony |
| Possible | אפשרי | An inference. The text should say so |
| Pending | ממתין לבדיקה | Not yet opened |
| History | רקע היסטורי | Town history, not a family record |
| Family account | לפי המשפחה | Told by the family, not yet in a record found here |

Do not add a fact that the sources do not support. If something comes from family memory, label it as a family account and say who remembers it.

## Adding a document scan

1. Compare the file with the scans already in `images/`. Yad Vashem sometimes shows one scan under more than one record number. Keep one file and name the other numbers in the caption.
2. Save it in `images/` as a short lowercase name, for example `images/pot-someone-1956.jpg`.
3. In `src/page.tsx`, add an entry to `DOCS` with the id, `src: "asset:pot-someone-1956.jpg"`, the family, the people it concerns, a title, a short label, who filed it, a caption and the archive link. Give every piece of text an English and a Hebrew value.
4. If a timeline event or a stop on Tzvi’s route should show it, add the id to `EV_DOCS` or `STOP_DOCS`.
5. Run `npm run build`. The build stops if an `asset:` name has no file.

Captions say what the document is, who filed or issued it, the date, and quote the lines that matter. If a word cannot be read, say so. Do not guess.

Four downloads in the original set were the same scan under another Yad Vashem number (16953503 is 987794, 8914435 is 14887324, and 8770613 and 8770614 are 490411). Each of those is stored once. The caption names the other numbers.

## Adding family photographs

The **Family photos** section is hidden while `family-photos/photos.json` is an empty list. It appears on the home page when the list has entries. No other code has to change.

1. Put the photograph in `family-photos/`, for example `family-photos/netanya-1960.jpg`. Use the file name only. Do not put a folder path in the list.
2. Add an entry to `family-photos/photos.json`:

```json
[
  {
    "src": "netanya-1960.jpg",
    "alt": ["Tzvi and Rachel in Netanya, about 1960", "צבי ורחל בנתניה, בסביבות 1960"],
    "caption": ["Tzvi and Rachel in Netanya, about 1960.", "צבי ורחל בנתניה, בסביבות 1960."]
  }
]
```

`alt` and `caption` are both required, and each one needs an English sentence and a Hebrew sentence. `alt` is the text a screen reader reads. `caption` is the line under the picture. They can be the same words.

3. Commit the photograph and the list, and push to `main`. The Pages workflow rebuilds the site. The picture is shown on the page, and the original file can be downloaded from the large view.

`family-photos/photos.example.json` is only an example. The site does not read it.

Do not put living people’s street addresses, phone numbers or email addresses on the site.

## Preview on your own computer

```bash
npm ci
pip install pillow
npm run build
npm run preview
```

Then open http://127.0.0.1:4173/goldblum-family/

The preview address includes `/goldblum-family/` because that is the path GitHub Pages uses.

## Publishing

`.github/workflows/pages.yml` builds the site and deploys it when `main` changes. It uses `actions/configure-pages` (with `enablement: true`), `actions/upload-pages-artifact` and `actions/deploy-pages`.

GitHub’s automatic token is not allowed to create a Pages site. `enablement: true` asks it to try. If Pages has never been switched on for this repository, the workflow cannot finish that step by itself. Turn it on once:

**Settings → Pages → Build and deployment → Source: GitHub Actions**

After that, every push to `main` publishes the site. The address is:

https://gidonstudinski.github.io/goldblum-family/
