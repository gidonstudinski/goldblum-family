import { useEffect, useRef, useState } from "react";
import { Image, resolveMedia } from "./kit.jsx";

export function mapsSearchUrl(query) {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
}

export function streetViewUrl(lat, lng) {
  return "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=" + lat + "," + lng;
}

export function mapEmbedUrl(lat, lng, zoom, he) {
  return "https://maps.google.com/maps?q=" + lat + "," + lng + "&z=" + zoom + "&output=embed&hl=" + (he ? "iw" : "en");
}

export const MAP_PLACES = [
  { key: "lipno", lat: 52.8473901, lng: 19.1792654, zoom: 13, n: 1, query: "Lipno, Poland", label: ["Lipno", "ליפנו"] },
  { key: "piotrkow", lat: 51.4082625, lng: 19.696167, zoom: 13, n: 2, query: "Piotrków Trybunalski, Poland", label: ["Piotrków Trybunalski", "פיוטרקוב טריבונלסקי"] },
  { key: "sosnowiec", lat: 50.2758201, lng: 19.1307934, zoom: 14, n: 3, query: "Sosnowiec, Poland", label: ["Sosnowiec", "סוסנוביץ"] },
  { key: "ostrowiec", lat: 50.9398768, lng: 21.38743, zoom: 13, n: 4, query: "Ostrowiec Świętokrzyski, Poland", label: ["Ostrowiec", "אוסטרובייץ"] },
  { key: "auschwitz", lat: 50.0337052, lng: 19.254035, zoom: 15, n: 5, query: "Monowitz memorial, Oświęcim, Poland", label: ["Auschwitz", "אושוויץ"] },
  { key: "buchenwald", lat: 51.0228042, lng: 11.2500954, zoom: 15, n: 6, query: "Buchenwald Memorial, Weimar, Germany", label: ["Buchenwald", "בוכנוולד"] },
  { key: "nordhausen", lat: 51.5345387, lng: 10.7506811, zoom: 15, n: 7, query: "Mittelbau-Dora Memorial, Nordhausen, Germany", label: ["Nordhausen", "נורדהאוזן"] },
  { key: "goslar", lat: 51.9087629, lng: 10.432211, zoom: 14, n: 8, query: "Goslar, Germany", label: ["Goslar", "גוסלר"] },
  { key: "israel", lat: 32.8193237, lng: 35.0361763, zoom: 12, n: 9, query: "Haifa Port, Israel", label: ["Israel", "ישראל"] },
];

export const ADDRESS_SPOTS = {
  sosnowiec: [
    { key: "mod31", lat: 50.2758201, lng: 19.1307934, zoom: 18, query: "Modrzejowska 31, Sosnowiec, Poland", label: ["Modrzejowska 31", "מוג'ז'יובסקה 31"] },
    { key: "mod29", lat: 50.2759199, lng: 19.1305679, zoom: 18, query: "Modrzejowska 29, Sosnowiec, Poland", label: ["Modrzejowska 29", "מוג'ז'יובסקה 29"] },
    { key: "okrzei50", lat: 50.2973411, lng: 19.1467749, zoom: 17, query: "Stefana Okrzei 50, Sosnowiec, Poland", label: ["Stefana Okrzei 50", "סטפנה אוקז'יי 50"] },
  ],
  goslar: [
    { key: "gunden1", lat: 51.9087629, lng: 10.432211, zoom: 18, query: "Gundenstraße 1, Goslar, Germany", label: ["Gundenstraße 1", "Gundenstraße 1"] },
    { key: "mauer3", lat: 51.9104988, lng: 10.4357854, zoom: 18, query: "Mauerstraße 3, Goslar, Germany", label: ["Mauerstraße 3", "Mauerstraße 3"] },
    { key: "breite46", lat: 51.9092434, lng: 10.4366069, zoom: 18, query: "Breite Straße 46, Goslar, Germany", label: ["Breitestraße 46", "Breitestraße 46"] },
  ],
};

export const PLACE_LINKS = {
  lipno: [{ label: ["Lipno", "ליפנו"], query: "Lipno, Poland", lat: 52.8473901, lng: 19.1792654 }],
  piotrkow: [{ label: ["Piotrków Trybunalski", "פיוטרקוב טריבונלסקי"], query: "Piotrków Trybunalski, Poland", lat: 51.4082625, lng: 19.696167 }],
  sosnowiec: [
    { label: ["Sosnowiec", "סוסנוביץ"], query: "Sosnowiec, Poland", lat: 50.2712401, lng: 19.2155628 },
    { label: ["Modrzejowska 31", "מוג'ז'יובסקה 31"], query: "Modrzejowska 31, Sosnowiec, Poland", lat: 50.2758201, lng: 19.1307934 },
    { label: ["Modrzejowska 29", "מוג'ז'יובסקה 29"], query: "Modrzejowska 29, Sosnowiec, Poland", lat: 50.2759199, lng: 19.1305679 },
    { label: ["Stefana Okrzei 50", "סטפנה אוקז'יי 50"], query: "Stefana Okrzei 50, Sosnowiec, Poland", lat: 50.2973411, lng: 19.1467749 },
  ],
  ostrowiec: [{ label: ["Ostrowiec Świętokrzyski", "אוסטרובייץ"], query: "Ostrowiec Świętokrzyski, Poland", lat: 50.9398768, lng: 21.38743 }],
  auschwitz: [{ label: ["Buna, Monowitz", "בונה, מונוביץ"], query: "Monowitz memorial, Oświęcim, Poland", lat: 50.0337052, lng: 19.254035 }],
  buchenwald: [{ label: ["Buchenwald", "בוכנוולד"], query: "Buchenwald Memorial, Weimar, Germany", lat: 51.0228042, lng: 11.2500954 }],
  nordhausen: [{ label: ["Mittelbau-Dora", "מיטלבאו-דורה"], query: "Mittelbau-Dora Memorial, Nordhausen, Germany", lat: 51.5345387, lng: 10.7506811 }],
  goslar: [
    { label: ["Goslar", "גוסלר"], query: "Goslar, Germany", lat: 51.9059936, lng: 10.4266284 },
    { label: ["Gundenstraße 1", "Gundenstraße 1"], query: "Gundenstraße 1, Goslar, Germany", lat: 51.9087629, lng: 10.432211 },
    { label: ["Mauerstraße 3", "Mauerstraße 3"], query: "Mauerstraße 3, Goslar, Germany", lat: 51.9104988, lng: 10.4357854 },
    { label: ["Breitestraße 46", "Breitestraße 46"], query: "Breite Straße 46, Goslar, Germany", lat: 51.9092434, lng: 10.4366069 },
  ],
  israel: [
    { label: ["Haifa port", "נמל חיפה"], query: "Haifa Port, Israel", lat: 32.8193237, lng: 35.0361763 },
    { label: ["Beit Lid transit camp", "מחנה המעבר בית ליד"], query: "Beit Lid Immigration Camp, Israel", lat: 32.315699, lng: 34.910788 },
    { label: ["Pardesiya", "פרדסיה"], query: "Pardesiya, Israel", lat: 32.3070353, lng: 34.9097723 },
    { label: ["Netanya", "נתניה"], query: "Netanya, Israel", lat: 32.3286181, lng: 34.8566246 },
    { label: ["Shikun Vatikim cemetery", "בית העלמין שיכון ותיקים"], query: "Shikun Vatikim cemetery, Netanya, Israel", lat: 32.2975186, lng: 34.8821721 },
  ],
  plocka: [{ label: ["Józefa Piłsudskiego, Lipno (prewar Płocka Street; house number unknown)", "Józefa Piłsudskiego, ליפנו (רחוב פלוצקה שלפני המלחמה; מספר הבית לא ידוע)"], query: "Józefa Piłsudskiego, Lipno, Poland" }],
};

const TZVI_PATH = ["lipno", "piotrkow", "ostrowiec", "auschwitz", "buchenwald", "nordhausen", "goslar", "israel"];
const RACHEL_PATH = ["sosnowiec", "goslar", "israel"];

export function MapLinks({ he, places }) {
  if (!places || !places.length) return null;
  return (
    <div className="map-links">
      {places.map((place) => (
        <span className="map-link-group" key={place.query}>
          <span className="map-link-name">{place.label[he ? 1 : 0]}</span>
          <a className="map-pill" href={mapsSearchUrl(place.query)} target="_blank" rel="noopener noreferrer">{he ? "מפות Google" : "Google Maps"}</a>
          {place.lat != null ? (
            <a className="map-pill" href={streetViewUrl(place.lat, place.lng)} target="_blank" rel="noopener noreferrer">{he ? "תצוגת רחוב" : "Google Street View"}</a>
          ) : null}
        </span>
      ))}
    </div>
  );
}

function RouteStrip({ he, title, keys, tone, selected, onSelect }) {
  return (
    <div className={"route-seq " + tone}>
      <p className="route-seq-title">{title}</p>
      <ol>
        {keys.map((key, index) => {
          const place = MAP_PLACES.find((p) => p.key === key);
          return (
            <li key={key}>
              <button type="button" className="btn" aria-pressed={place.key === selected} onClick={() => onSelect(place.key)}>
                {index + 1}. {place.label[he ? 1 : 0]}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function keysFor(who) {
  if (who === "tzvi") return TZVI_PATH;
  if (who === "rachel") return RACHEL_PATH;
  return MAP_PLACES.map((place) => place.key);
}

function routeNumber(path, key) {
  const index = path.indexOf(key);
  return index < 0 ? 0 : index + 1;
}

function pinLabel(key, who) {
  const tzvi = routeNumber(TZVI_PATH, key);
  const rachel = routeNumber(RACHEL_PATH, key);
  if (who === "tzvi") return String(tzvi);
  if (who === "rachel") return String(rachel);
  if (tzvi && rachel) return tzvi + "·" + rachel;
  return String(tzvi || rachel);
}

export function RouteMap({ he, selected, onSelect, story }) {
  const active = MAP_PLACES.find((p) => p.key === selected) || null;
  const [who, setWho] = useState("all");
  const [spotKey, setSpotKey] = useState("");
  const [fitTick, setFitTick] = useState(0);
  const storyRef = useRef(null);
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const leafletRef = useRef(null);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const spots = active ? ADDRESS_SPOTS[active.key] || [] : [];
  const spot = spots.find((item) => item.key === spotKey) || null;
  const view = spot || active;
  const visibleKeys = keysFor(who);

  useEffect(() => { setSpotKey(""); }, [selected]);

  useEffect(() => {
    let cancelled = false;
    let observer = null;
    const refresh = () => {
      if (mapRef.current) mapRef.current.invalidateSize();
    };
    (async () => {
      const leaflet = await import("leaflet");
      const L = leaflet.default || leaflet;
      if (cancelled || !mapEl.current) return;
      if (mapEl.current._leaflet_id && mapRef.current) return;
      if (mapEl.current._leaflet_id) {
        try { mapEl.current._leaflet_id = undefined; } catch (e) { /* leftover id after a previous mount */ }
      }
      leafletRef.current = L;
      const map = L.map(mapEl.current, { scrollWheelZoom: false, attributionControl: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>",
        maxZoom: 19,
      }).addTo(map);
      mapRef.current = map;
      layerRef.current = L.layerGroup().addTo(map);
      setFitTick((n) => n + 1);
      refresh();
      window.requestAnimationFrame(refresh);
      window.setTimeout(refresh, 80);
      window.setTimeout(refresh, 240);
      window.addEventListener("resize", refresh);
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(refresh);
        observer.observe(mapEl.current);
      }
    })();
    return () => {
      cancelled = true;
      window.removeEventListener("resize", refresh);
      if (observer) observer.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!L || !map || !layer) return;
    layer.clearLayers();
    const places = MAP_PLACES.filter((place) => visibleKeys.includes(place.key));
    const draw = (keys, color) => {
      const latlngs = keys.filter((key) => visibleKeys.includes(key)).map((key) => {
        const place = MAP_PLACES.find((item) => item.key === key);
        return [place.lat, place.lng];
      });
      if (latlngs.length > 1) L.polyline(latlngs, { color, weight: 3, opacity: 0.9 }).addTo(layer);
    };
    if (who !== "rachel") draw(TZVI_PATH, "#365f8a");
    if (who !== "tzvi") draw(RACHEL_PATH, "#b05b46");
    places.forEach((place) => {
      const on = place.key === selected && !spot;
      const tzviN = routeNumber(TZVI_PATH, place.key);
      const rachelN = routeNumber(RACHEL_PATH, place.key);
      const shared = who === "all" && tzviN && rachelN;
      const label = pinLabel(place.key, who);
      const tone = who === "rachel" || (!tzviN && rachelN) ? " rachel" : "";
      const icon = L.divIcon({
        className: "station-pin" + tone + (shared ? " shared" : "") + (on ? " on" : ""),
        html: "<span>" + label + "</span>",
        iconSize: shared ? [46, 30] : [30, 30],
        iconAnchor: shared ? [23, 15] : [15, 15],
      });
      const marker = L.marker([place.lat, place.lng], { icon, title: place.label[he ? 1 : 0], keyboard: true });
      const whoLine = shared
        ? (he ? "צבי " + tzviN + " · רחל " + rachelN : "Tzvi " + tzviN + " · Rachel " + rachelN)
        : label;
      marker.bindPopup(
        "<strong>" + whoLine + ". " + place.label[he ? 1 : 0] + "</strong><br>" +
        "<a href=\"" + mapsSearchUrl(place.query) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + (he ? "מפות Google" : "Google Maps") + "</a> · " +
        "<a href=\"" + streetViewUrl(place.lat, place.lng) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + (he ? "תצוגת רחוב" : "Street View") + "</a>"
      );
      marker.on("click", () => selectRef.current(place.key));
      marker.addTo(layer);
    });
    if (spot) {
      map.flyTo([spot.lat, spot.lng], spot.zoom, { duration: 0.6 });
    } else if (active && selected) {
      map.flyTo([active.lat, active.lng], Math.max(active.zoom, 6), { duration: 0.6 });
    } else if (places.length) {
      map.fitBounds(places.map((place) => [place.lat, place.lng]), { padding: [28, 28], maxZoom: 6 });
    }
  }, [who, selected, spotKey, he, fitTick]);

  useEffect(() => {
    if (!selected) return;
    if (window.matchMedia("(max-width: 860px)").matches) storyRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected, spotKey]);

  const showAll = () => {
    setSpotKey("");
    onSelect("");
    setFitTick((n) => n + 1);
  };

  return (
    <div className="map-block">
      <div className="map-toolbar">
        <div className="map-places" role="group" aria-label={he ? "סינון לפי אדם" : "Filter by person"}>
          {[["all", he ? "הכול" : "All"], ["tzvi", he ? "צבי" : "Tzvi"], ["rachel", he ? "רחל" : "Rachel"]].map(([value, label]) => (
            <button key={value} type="button" className="btn" aria-pressed={who === value} onClick={() => { setWho(value); showAll(); }}>{label}</button>
          ))}
        </div>
        <button type="button" className="btn primary" onClick={showAll}>{he ? "הצג את כל התחנות" : "Show all stations"}</button>
      </div>
      <div className="map-legend">
        <span><i className="swatch tzvi" />{he ? "דרכו של צבי" : "Tzvi's route"}</span>
        <span><i className="swatch rachel" />{he ? "דרכה של רחל, ככל שהיא ידועה" : "Rachel's route, as far as known"}</span>
        <span>{he ? "תחנה משותפת מסומנת בשני המספרים" : "A shared stop shows both route numbers"}</span>
      </div>
      <div className="route-seqs">
        {who !== "rachel" ? <RouteStrip he={he} title={he ? "דרכו של צבי" : "Tzvi's route"} keys={TZVI_PATH} tone="tzvi" selected={selected} onSelect={onSelect} /> : null}
        {who !== "tzvi" ? <RouteStrip he={he} title={he ? "דרכה של רחל, ככל שהיא ידועה" : "Rachel's route, as far as known"} keys={RACHEL_PATH} tone="rachel" selected={selected} onSelect={onSelect} /> : null}
      </div>
      {spots.length ? (
        <div className="map-places address-places">
          {spots.map((item) => (
            <button key={item.key} type="button" className="btn" aria-pressed={spotKey === item.key} onClick={() => setSpotKey(item.key)}>
              {item.label[he ? 1 : 0]}
            </button>
          ))}
        </div>
      ) : null}
      <div className="map-stage">
        <div className="map-frame">
          <div ref={mapEl} className="map-canvas" role="application" aria-label={he ? "מפת המסלול של המשפחה" : "Map of the family's route"} />
          {view ? (
            <div className="map-actions">
              <a className="map-pill" href={mapsSearchUrl(view.query)} target="_blank" rel="noopener noreferrer">{he ? "פתיחה במפות Google" : "Open in Google Maps"}</a>
              <a className="map-pill" href={streetViewUrl(view.lat, view.lng)} target="_blank" rel="noopener noreferrer">{he ? "תצוגת רחוב" : "Google Street View"}</a>
            </div>
          ) : null}
        </div>
        <aside className="map-story" aria-live="polite" ref={storyRef}>
          {selected ? story : (
            <div>
              <p className="kicker">{he ? "כל התחנות" : "All stations"}</p>
              <h3>{he ? "המסלול כולו" : "The whole journey"}</h3>
              <p>{he ? "המפה מציגה את כל התחנות יחד. בחרו תחנה כדי להתקרב אליה ולקרוא את סיפורה." : "The map shows every station together. Choose a station to zoom in and read its story."}</p>
            </div>
          )}
          {selected ? <MapLinks he={he} places={spot ? [{ label: spot.label, query: spot.query, lat: spot.lat, lng: spot.lng }] : PLACE_LINKS[selected]} /> : null}
        </aside>
      </div>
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
