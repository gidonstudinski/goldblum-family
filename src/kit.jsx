import { createContext, useContext, useEffect, useId, useState, useRef, Fragment } from "react";
import { createPortal } from "react-dom";
import { MEDIA } from "./generated/media.js";
import { buildPath } from "./route.js";

export { Fragment, useState, useEffect, useRef };
export const LangContext = createContext({ he: false });

const theme = {
  text: {
    primary: "var(--text)",
    secondary: "var(--text-2)",
    tertiary: "var(--text-3)",
    accent: "var(--accent)",
  },
  border: { default: "var(--border)", strong: "var(--border-strong)" },
  bg: { subtle: "var(--bg-subtle)" },
  font: {
    heading3: { fontFamily: "var(--serif)", fontSize: "1.35rem", lineHeight: 1.3, fontWeight: 600 },
    body1: { fontFamily: "var(--sans)", fontSize: "1.05rem", lineHeight: 1.55, fontWeight: 400 },
    body2: { fontFamily: "var(--sans)", fontSize: "0.98rem", lineHeight: 1.6, fontWeight: 400 },
    label: { fontFamily: "var(--sans)", fontSize: "0.84rem", lineHeight: 1.4, fontWeight: 400 },
    caption: { fontFamily: "var(--sans)", fontSize: "0.78rem", lineHeight: 1.45, fontWeight: 400 },
  },
  motion: { hover: "background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease" },
};

export function useGrokTheme() {
  return theme;
}

export function resolveMedia(src) {
  const name = String(src || "").replace(/^asset:/, "");
  return MEDIA[name] || { thumb: src, web: src, original: src, w: 4, h: 5 };
}

export function useNarrow(query = "(max-width: 860px)") {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return narrow;
}

export function SiteHeader({ he, lang, tab, tabs, onLang, onTab, hrefFor }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [tab, lang]);
  const home = buildPath({ lang, tab: "home", tz: "life", ra: "about", so: "records" });
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="brand" href={home} onClick={(event) => { event.preventDefault(); onTab("home"); }}>
          <span className="brand-kicker">{he ? "היסטוריה משפחתית" : "A family history"}</span>
          <span className="brand-name">{he ? "משפחת גולדבלום" : "The Goldblum family"}</span>
        </a>
        <div className="header-tools">
          <div className="lang-switch" role="group" aria-label={he ? "שפה" : "Language"}>
            <button type="button" aria-pressed={lang === "en"} onClick={() => onLang("en")}>English</button>
            <button type="button" aria-pressed={lang === "he"} onClick={() => onLang("he")}>עברית</button>
          </div>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((value) => !value)}>
            {open ? (he ? "סגירה" : "Close") : (he ? "תפריט" : "Menu")}
          </button>
        </div>
      </div>
      <nav id="site-nav" className={`site-nav${open ? " open" : ""}`} aria-label={he ? "מדורי האתר" : "Site sections"}>
        <div className="site-nav-inner">
          {tabs.map((item) => {
            const on = item.key === tab;
            return (
              <a
                key={item.key}
                className="nav-link"
                href={hrefFor(item.key)}
                aria-current={on ? "page" : undefined}
                onClick={(event) => { event.preventDefault(); onTab(item.key); setOpen(false); }}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

export function Page({ title, summary, children, top, hideMast }) {
  const { he } = useContext(LangContext);
  const bits = String(title).split(" · ").map((part) => part.trim()).filter(Boolean);
  const ordered = he ? [...bits].reverse() : bits;
  return (
    <div className="site">
      <a className="skip" href="#content">{he ? "דילוג לתוכן" : "Skip to content"}</a>
      {top}
      <div className={`page${hideMast ? " feature" : ""}`}>
        {hideMast ? null : (
        <header className="mast">
          <p className="eyebrow">{he ? "היסטוריה משפחתית" : "A family history"}</p>
          <h1>
            {ordered.map((part) => {
              const hebrew = /[\u0590-\u05FF]/.test(part);
              return <span key={part} dir={hebrew ? "rtl" : "ltr"} lang={hebrew ? "he" : "en"}>{part}</span>;
            })}
          </h1>
          {summary ? <p className="summary">{summary}</p> : null}
        </header>
        )}
        <main id="content">{children}</main>
        <footer className="colophon">
          <p>{he ? "משפחת גולדבלום. כל עובדה מובאת עם מקור ועם מידת הוודאות שלה." : "The Goldblum family. Each fact is given with its source and with how sure it is."}</p>
          <p className="version"><a href={buildPath({ lang: he ? "he" : "en", tab: "sources", tz: "life", ra: "about", so: "versions" })}>{he ? "גרסה v5" : "Version v5"}</a></p>
        </footer>
      </div>
    </div>
  );
}

export function Section({ heading, caption, children, id }) {
  return (
    <section className="block" id={id}>
      {heading ? <h2>{heading}</h2> : null}
      {caption ? <p className="caption">{caption}</p> : null}
      {children}
    </section>
  );
}

export function Text({ children }) {
  return <p className="prose">{children}</p>;
}

export function Properties({ items = [] }) {
  return (
    <dl className="props">
      {items.map((item, index) => (
        <div key={index}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BulletList({ items = [] }) {
  return (
    <ul className="bullets">
      {items.map((item, index) => <li key={index}>{item}</li>)}
    </ul>
  );
}

export function NumberedList({ items = [] }) {
  return (
    <ol className="numbers">
      {items.map((item, index) => <li key={index}>{item}</li>)}
    </ol>
  );
}

export function LinkCards({ links = [] }) {
  return (
    <ul className="links">
      {links.map((link, index) => (
        <li key={index}>
          <a href={link.href} target="_blank" rel="noreferrer">
            <span className="link-title">{link.title}</span>
            {link.site ? <span className="link-site">{link.site}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}

function tableCell(value) {
  if (value && typeof value === "object" && !Array.isArray(value) && !value.$$typeof && "text" in value) return value.text;
  return value;
}

export function Table({ columns = [], rows = [] }) {
  return (
    <div className="table-wrap" tabIndex={0}>
      <table>
        <thead>
          <tr>{columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{tableCell(cell)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Segmented({ options = [], value, onChange }) {
  return (
    <div className="segmented" role="group">
      {options.map((option) => (
        option.href ? (
          <a key={option.value} href={option.href} aria-current={value === option.value ? "page" : undefined} aria-pressed={value === option.value} onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return; event.preventDefault(); onChange(option.value); }}>
            {option.label}
            {option.count != null ? <span className="count">{option.count}</span> : null}
          </a>
        ) : (
          <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
            {option.label}
            {option.count != null ? <span className="count">{option.count}</span> : null}
          </button>
        )
      ))}
    </div>
  );
}

export function Select({ label, value, onChange, options = [] }) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

export function Toggle({ label, value, onChange }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={!!value} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function Button({ label, onClick, disabled, variant, icon }) {
  return (
    <button type="button" className={`btn ${variant || ""}`.trim()} onClick={onClick} disabled={disabled}>
      {icon === "refresh" ? (
        <svg className="ico" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M13.2 8a5.2 5.2 0 1 1-1.3-3.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M13.4 2.4v3.1H10.3" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      ) : null}
      {label}
    </button>
  );
}

export function Quote({ cite, children }) {
  return (
    <blockquote className="quote">
      <p>{children}</p>
      {cite ? <footer>{cite}</footer> : null}
    </blockquote>
  );
}

export function Callout({ lead, children }) {
  return (
    <aside className="callout">
      <p className="callout-lead">{lead}</p>
      <p>{children}</p>
    </aside>
  );
}

export function Checklist({ items = [] }) {
  const { he } = useContext(LangContext);
  return (
    <ul className="checks">
      {items.map((item, index) => (
        <li key={index} data-done={item.done ? "true" : "false"}>
          <span className="mark" aria-hidden="true" />
          <span className="check-status">{item.done ? (he ? "בוצע" : "Done") : (he ? "פתוח" : "Open")}</span>
          <span className="check-text">{item.text}</span>
          {item.meta ? <span className="check-meta">{item.meta}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function Image({ src, alt, ratio = "4/5", fit = "contain", large = false }) {
  const media = resolveMedia(src);
  const [width, height] = String(ratio).split("/").map((part) => Number(part) || 1);
  const url = large ? media.web : (media.thumb || media.web);
  return (
    <span className="frame" style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={url} alt={alt || ""} loading="lazy" decoding="async" width={large ? media.w : (media.tw || media.w)} height={large ? media.h : (media.th || media.h)} style={{ objectFit: fit }} />
    </span>
  );
}

function useLockBody(active) {
  useEffect(() => {
    if (!active) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [active]);
}

export function Sheet({ title, onClose, children, closeLabel }) {
  const closeRef = useRef(null);
  useLockBody(true);
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previous && previous.focus) previous.focus();
    };
  }, [onClose]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="sheet" role="presentation" onClick={onClose}>
      <div className="sheet-panel" role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />
        <div className="lightbox-bar">
          <button ref={closeRef} type="button" className="btn primary" onClick={onClose}>{closeLabel}</button>
        </div>
        {title ? <h2>{title}</h2> : null}
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Lightbox({ title, kicker, caption, src, alt, ratio, sourceHref, sourceLabel, sourceSite, onClose, onPrev, onNext, labels, translation }) {
  const media = resolveMedia(src);
  const closeRef = useRef(null);
  const stageRef = useRef(null);
  const [width, height] = String(ratio || "4/5").split("/").map((part) => Number(part) || 1);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [pane, setPane] = useState("scan");
  const drag = useRef(null);
  useLockBody(true);
  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setPane("scan");
  }, [src]);
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") (document.documentElement.dir === "rtl" ? onNext : onPrev)?.();
      if (event.key === "ArrowRight") (document.documentElement.dir === "rtl" ? onPrev : onNext)?.();
      if (event.key === "+" || event.key === "=") setScale((value) => Math.min(4, value + 0.25));
      if (event.key === "-") setScale((value) => Math.max(1, value - 0.25));
      if (event.key !== "Tab") return;
      const root = closeRef.current?.closest("[role='dialog']");
      if (!root) return;
      const items = [...root.querySelectorAll("button, a[href]")].filter((node) => !node.disabled);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previous && previous.focus) previous.focus();
    };
  }, [onClose, onPrev, onNext, src]);
  if (typeof document === "undefined") return null;
  const zoomBy = (delta) => setScale((value) => Math.min(4, Math.max(1, value + delta)));
  return createPortal(
    <div className="lightbox" role="presentation" onClick={onClose}>
      <div
        className="lightbox-panel"
        role="dialog"
        aria-modal="true"
        aria-label={labels.dialog || title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lightbox-bar">
          <button ref={closeRef} type="button" className="btn primary" onClick={onClose}>{labels.close}</button>
          <button type="button" className="btn" onClick={onPrev} disabled={!onPrev}>{labels.prev}</button>
          <button type="button" className="btn" onClick={onNext} disabled={!onNext}>{labels.next}</button>
          <a className="btn" href={media.original} download>{labels.download}</a>
        </div>
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
        {translation ? (
          <div className="reader-tabs" role="group">
            <button type="button" className="btn" aria-pressed={pane === "scan"} onClick={() => setPane("scan")}>{labels.scan || "Scan"}</button>
            <button type="button" className="btn" aria-pressed={pane === "translation"} onClick={() => setPane("translation")}>{labels.translation || "Translation"}</button>
          </div>
        ) : null}
        {pane === "translation" && translation ? (
          <div className="inline-detail">{translation}</div>
        ) : (
          <>
            <div className="zoom-tools">
              <button type="button" className="btn" onClick={() => zoomBy(0.25)}>{labels.zoomIn || "Zoom in"}</button>
              <button type="button" className="btn" onClick={() => zoomBy(-0.25)} disabled={scale <= 1}>{labels.zoomOut || "Zoom out"}</button>
              <button type="button" className="btn" onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }}>{labels.zoomReset || "Reset zoom"}</button>
            </div>
            <div
              ref={stageRef}
              className="lightbox-stage"
              style={{ aspectRatio: `${width} / ${height}` }}
              onWheel={(event) => {
                event.preventDefault();
                zoomBy(event.deltaY < 0 ? 0.15 : -0.15);
              }}
              onPointerDown={(event) => {
                if (scale <= 1) return;
                drag.current = { x: event.clientX - offset.x, y: event.clientY - offset.y };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                if (!drag.current) return;
                setOffset({ x: event.clientX - drag.current.x, y: event.clientY - drag.current.y });
              }}
              onPointerUp={() => { drag.current = null; }}
            >
              <img
                src={media.web}
                alt={alt || title}
                width={media.w}
                height={media.h}
                draggable={false}
                style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
              />
            </div>
          </>
        )}
        {caption ? <p className="prose">{caption}</p> : null}
        {sourceHref ? (
          <p className="source-line">
            <a href={sourceHref} target="_blank" rel="noreferrer">{sourceLabel}</a>
            {sourceSite ? <span> · {sourceSite}</span> : null}
          </p>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
