import { Image, resolveMedia } from "./kit.jsx";

const LON0 = 8;
const LON1 = 36.2;
const LAT0 = 31.2;
const LAT1 = 55.2;

function project(lon, lat) {
  const x = 36 + ((lon - LON0) / (LON1 - LON0)) * 728;
  const y = 28 + ((LAT1 - lat) / (LAT1 - LAT0)) * 470;
  return [x, y];
}

export const MAP_PLACES = [
  { key: "lipno", lon: 19.18, lat: 52.84, n: 1, major: true, label: ["Lipno", "ליפנו"] },
  { key: "piotrkow", lon: 19.70, lat: 51.41, n: 2, major: true, label: ["Piotrków Trybunalski", "פיוטרקוב טריבונלסקי"] },
  { key: "sosnowiec", lon: 19.14, lat: 50.29, n: 3, major: true, label: ["Sosnowiec", "סוסנוביץ"] },
  { key: "ostrowiec", lon: 21.39, lat: 50.93, n: 4, major: false, label: ["Ostrowiec", "אוסטרובייץ"] },
  { key: "auschwitz", lon: 19.20, lat: 50.03, n: 5, major: false, label: ["Auschwitz", "אושוויץ"] },
  { key: "buchenwald", lon: 11.25, lat: 51.02, n: 6, major: false, label: ["Buchenwald", "בוכנוולד"] },
  { key: "nordhausen", lon: 10.79, lat: 51.50, n: 7, major: false, label: ["Nordhausen", "נורדהאוזן"] },
  { key: "goslar", lon: 10.43, lat: 51.91, n: 8, major: true, label: ["Goslar", "גוסלר"] },
  { key: "israel", lon: 34.85, lat: 32.30, n: 9, major: true, label: ["Israel", "ישראל"] },
];

const TZVI_PATH = ["lipno", "piotrkow", "ostrowiec", "auschwitz", "buchenwald", "nordhausen", "goslar", "israel"];
const RACHEL_PATH = ["sosnowiec", "goslar", "israel"];

function pathD(keys) {
  return keys.map((key, i) => {
    const place = MAP_PLACES.find((p) => p.key === key);
    const [x, y] = project(place.lon, place.lat);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

export function RouteMap({ he, selected, onSelect, story }) {
  const active = MAP_PLACES.find((p) => p.key === selected) || MAP_PLACES[0];
  return (
    <div className="map-stage">
      <div className="map-frame" dir="ltr">
        <svg className="route-map" viewBox="0 0 800 530" role="img" aria-label={he ? "מפת המסלול של המשפחה" : "Map of the family's route"}>
          <rect width="800" height="530" fill="#e7dcc8" />
          <path d="M48 86 C90 48, 150 42, 198 70 C230 52, 286 58, 318 86 C360 64, 430 78, 468 112 C520 96, 575 118, 612 150 L640 210 C612 246, 560 262, 528 292 C500 330, 470 372, 448 430 L392 456 C330 438, 276 414, 232 378 C176 372, 118 338, 86 286 C52 230, 36 156, 48 86 Z" fill="#f3ead8" stroke="#b7a48a" strokeWidth="1.4" />
          <path d="M300 78 C338 70, 372 86, 392 118 C404 150, 392 176, 360 188 C328 176, 308 146, 300 78 Z" fill="#efe2cc" stroke="#c4b193" />
          <path d="M214 168 C250 156, 292 164, 318 188 C300 214, 258 220, 226 204 Z" fill="#efe2cc" stroke="#c4b193" />
          <path d="M448 430 C490 448, 530 470, 548 508 L590 500 C620 470, 648 430, 690 408 C730 396, 756 360, 768 318" fill="none" stroke="#c5d7db" strokeWidth="16" opacity="0.85" />
          <path d="M70 118 C120 96, 176 104, 214 128" fill="none" stroke="#c5d7db" strokeWidth="12" opacity="0.8" />
          <path d="M690 430 C704 448, 708 470, 700 492" fill="none" stroke="#b7a48a" strokeWidth="1.2" />
          <text x="48" y="36" className="map-kicker">{he ? "מפה סכמטית · מיקום יחסי" : "Schematic map · relative positions"}</text>
          <path d={pathD(RACHEL_PATH)} className="route-line rachel" />
          <path d={pathD(TZVI_PATH)} className="route-line tzvi" />
          {MAP_PLACES.map((place) => {
            const [x, y] = project(place.lon, place.lat);
            const on = place.key === active.key;
            const label = place.label[he ? 1 : 0];
            return (
              <g key={place.key} className={`map-pin${on ? " on" : ""}${place.major ? " major" : ""}`}>
                <circle cx={x} cy={y} r={on ? 13 : place.major ? 10 : 7} />
                <text x={x} y={y + 4} textAnchor="middle">{place.n}</text>
                <text x={x + (place.key === "israel" ? -8 : 14)} y={y - 12} textAnchor={place.key === "israel" ? "end" : "start"} className="map-label">{label}</text>
                <rect x={x - 18} y={y - 18} width="36" height="36" fill="transparent" onClick={() => onSelect(place.key)} style={{ cursor: "pointer" }}>
                  <title>{label}</title>
                </rect>
              </g>
            );
          })}
        </svg>
        <div className="map-legend">
          <span><i className="swatch tzvi" />{he ? "דרכו של צבי" : "Tzvi's path"}</span>
          <span><i className="swatch rachel" />{he ? "דרכה של רחל, ככל שהיא ידועה" : "Rachel's path, as far as it is known"}</span>
        </div>
        <div className="map-places">
          {MAP_PLACES.map((place) => (
            <button key={place.key} type="button" className="btn" aria-pressed={place.key === active.key} onClick={() => onSelect(place.key)}>
              {place.n}. {place.label[he ? 1 : 0]}
            </button>
          ))}
        </div>
      </div>
      <aside className="map-story" aria-live="polite">
        {story}
      </aside>
    </div>
  );
}

export function DocumentSpread({ he, docs, activeId, onSelect, onZoom, translation, mobilePane, onPane }) {
  const active = docs.find((d) => d.id === activeId) || docs[0];
  const media = resolveMedia(active.src);
  return (
    <div className="doc-spread">
      <div className="folio-switch" role="group" aria-label={he ? "בחירת סריקה" : "Choose a scan"}>
        {docs.map((doc) => (
          <button key={doc.id} type="button" className="btn" aria-pressed={doc.id === active.id} onClick={() => onSelect(doc.id)}>
            {doc.short}
          </button>
        ))}
      </div>
      <div className="spread-tabs" role="group">
        <button type="button" className="btn" aria-pressed={mobilePane === "scan"} onClick={() => onPane("scan")}>{he ? "סריקה" : "Scan"}</button>
        <button type="button" className="btn" aria-pressed={mobilePane === "text"} onClick={() => onPane("text")}>{he ? "תרגום" : "Translation"}</button>
      </div>
      <div className={`spread-grid pane-${mobilePane}`}>
        <figure className="spread-scan">
          <button type="button" className="spread-zoom" onClick={() => onZoom(active.id)} aria-label={(he ? "הגדלה: " : "Enlarge: ") + active.title}>
            <img src={media.web} alt={active.title} width={media.w} height={media.h} />
            <span className="tap-hint">{he ? "הגדלת הסריקה" : "Enlarge scan"}</span>
          </button>
          <figcaption>{active.caption}</figcaption>
        </figure>
        <div className="spread-text">
          <p className="kicker">{active.by}</p>
          <h3>{active.title}</h3>
          {translation}
        </div>
      </div>
    </div>
  );
}

export function HeroPortrait({ he, onOpen }) {
  return (
    <button type="button" className="hero-portrait" onClick={onOpen} aria-label={he ? "הגדלת הדיוקן" : "Enlarge portrait"}>
      <span className="portrait-mat">
        <Image src="asset:tzvi-portrait.jpg" alt={he ? "צבי גולדבלום, מתוך עדות הווידאו שלו ביד ושם, 31 במאי 2006" : "Tzvi Goldblum, from his Yad Vashem video testimony, 31 May 2006"} ratio="11/14" fit="cover" large />
      </span>
      <span className="portrait-caption">{he ? "צבי גולדבלום, 2006 · להגדלה" : "Tzvi Goldblum, 2006 · enlarge"}</span>
    </button>
  );
}
