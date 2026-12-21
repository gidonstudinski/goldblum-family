import { useContext, useEffect, useState } from "react";
import { LangContext, Lightbox, Section } from "./kit.jsx";
import { siteBase } from "./route.js";

function text(pair, he) {
  if (!pair) return "";
  if (Array.isArray(pair)) return pair[he ? 1 : 0] || pair[0] || "";
  return String(pair);
}

function both(pair) {
  if (!pair) return "";
  if (Array.isArray(pair)) return `${pair[0] || ""} — ${pair[1] || pair[0] || ""}`;
  return String(pair);
}

export function FamilyPhotos() {
  const { he } = useContext(LangContext);
  const [photos, setPhotos] = useState(null);
  const [open, setOpen] = useState(-1);

  useEffect(() => {
    let cancelled = false;
    fetch(`${siteBase()}/family-photos/photos.json`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (cancelled) return;
        setPhotos(Array.isArray(data) ? data.filter((item) => item && item.src) : []);
      })
      .catch(() => {
        if (!cancelled) setPhotos([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!photos || photos.length === 0) return null;
  const current = open >= 0 ? photos[open] : null;
  const captionOf = (photo) => text(photo.caption || photo.alt, he);

  return (
    <div id="family-photos">
    <Section
      heading={he ? "תמונות משפחה" : "Family photos"}
      caption={he ? "תצלומים שהמשפחה הוסיפה. בחרו תצלום כדי להגדיל אותו." : "Photographs added by the family. Select one to enlarge it."}
    >
      <div className="photo-grid">
        {photos.map((photo, index) => (
          <button key={photo.src + index} type="button" className="photo-card" onClick={() => setOpen(index)}>
            <span className="frame" style={{ aspectRatio: photo.w && photo.h ? `${photo.w} / ${photo.h}` : "4 / 5" }}>
              <img src={photo.thumb || photo.src} alt={both(photo.alt)} loading="lazy" decoding="async" width={photo.w || 4} height={photo.h || 5} />
            </span>
            <span className="photo-caption">{captionOf(photo)}</span>
          </button>
        ))}
      </div>
      {current ? (
        <Lightbox
          title={captionOf(current)}
          kicker={he ? "תמונת משפחה" : "Family photograph"}
          caption={captionOf(current)}
          src={current.asset || current.src}
          alt={both(current.alt)}
          ratio={current.w && current.h ? `${current.w}/${current.h}` : "4/5"}
          onClose={() => setOpen(-1)}
          onPrev={open > 0 ? () => setOpen(open - 1) : undefined}
          onNext={open < photos.length - 1 ? () => setOpen(open + 1) : undefined}
          labels={{
            close: he ? "סגירה" : "Close",
            prev: he ? "הקודם" : "Previous",
            next: he ? "הבא" : "Next",
            download: he ? "הורדת התצלום המקורי" : "Download the original photograph",
            dialog: he ? "תמונת משפחה" : "Family photograph",
            zoomIn: he ? "הגדלה" : "Zoom in",
            zoomOut: he ? "הקטנה" : "Zoom out",
            zoomReset: he ? "איפוס הגודל" : "Reset zoom",
            scan: he ? "תצלום" : "Photograph",
            translation: he ? "כיתוב" : "Caption",
          }}
        />
      ) : null}
    </Section>
    </div>
  );
}
