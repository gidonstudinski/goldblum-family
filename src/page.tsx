// Reader-facing sentences are pairs: ["English", "עברית"]. Change both halves together.
import { Page, Section, Text, Properties, BulletList, LinkCards, Table, Segmented, Select, Toggle, Button, Quote, Callout, Checklist, NumberedList, Fragment, Image, Lightbox, Sheet, SiteHeader, LangContext, useGrokTheme, useNarrow, useState, useEffect, useRef } from "./kit.jsx";
import type { ReactNode } from "react";
import { FamilyPhotos } from "./photos.jsx";
import { DocumentSpread, HeroPortrait, MapLinks, PLACE_LINKS, RouteMap } from "./story.jsx";
import { parsePath, buildPath, routeTitle, currentHash } from "./route.js";
import { scheduleScroll, isModifiedClick, internalUrl } from "./nav.js";

type B = [string, string];
const C = { goldblum: "#365f8a", hershkorn: "#4d7399", guterman: "#2f6478", gutermanLight: "#4d7f90", studinski: "#2f5d52", gerber: "#6b5340", next: "#3d6d94", survived: "#1f6b45", murdered: "#8E3B46", died: "#3d4f63", unknown: "#4b5b6e", confirmed: "#365f8a", probable: "#4d7399", memoir: "#3d6d94", possible: "#5d7388", pending: "#4b5b6e", context: "#3d6f86", ghetto: "#365f8a", israel: "#2f5f86", family: "#2f6478" };
type Ev = "confirmed" | "probable" | "memoir" | "possible" | "pending" | "context" | "family";
const EV_COL: Record<Ev, string> = { confirmed: C.confirmed, probable: C.probable, memoir: C.memoir, possible: C.possible, pending: C.pending, context: C.context, family: C.family };
const EV_LABEL: Record<Ev, B> = { confirmed: ["Confirmed", "מאומת"], probable: ["Probable", "סביר"], memoir: ["Per memoir or testimony", "לפי הזיכרונות או העדות"], possible: ["Possible", "אפשרי"], pending: ["Pending", "ממתין לבדיקה"], context: ["History", "רקע היסטורי"], family: ["Family account", "לפי המשפחה"] };

function Badge({ ev, label, he }: { ev: Ev; label?: string; he: boolean }) {
  const t = useGrokTheme();
  const col = EV_COL[ev];
  const hollow = ev === "possible" || ev === "pending";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "1px 9px", borderRadius: 999, border: `1px ${hollow ? "dashed" : "solid"} ${col}`, background: hollow ? "transparent" : col + "24", color: t.text.primary, ...t.font.caption, whiteSpace: "nowrap" }}>
      <span style={{ width: 7, height: 7, borderRadius: 999, background: hollow ? "transparent" : col, border: `1.5px solid ${col}` }} />
      {label ?? EV_LABEL[ev][he ? 1 : 0]}
    </span>
  );
}

function Pill({ col, label, hollow }: { col: string; label: string; hollow?: boolean }) {
  const t = useGrokTheme();
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, ...t.font.caption, padding: "1px 9px", borderRadius: 999, background: hollow ? "transparent" : col + "24", border: `1px ${hollow ? "dashed" : "solid"} ${col}`, color: t.text.primary }}>
      <span style={{ width: 7, height: 7, borderRadius: 999, background: hollow ? "transparent" : col, border: `1.5px solid ${col}` }} />
      {label}
    </span>
  );
}

const YV = (id: string): string => "https://collections.yadvashem.org/en/names/" + id;
type Lk = { t: B; s: B; k: B; href: string };
const lk = (t: B, s: B, href: string, k?: B): Lk => ({ t, s, href, k: k ?? t });
const SITE: Record<string, B> = {
  yvN: ["Yad Vashem · Names database", "יד ושם · מאגר השמות"], yvT: ["Yad Vashem · Testimony", "יד ושם · עדות"], yv: ["Yad Vashem", "יד ושם"], sl: ["Sefer Lipno · JewishGen", "ספר ליפנו · JewishGen"], jg: ["JewishGen", "JewishGen"], zchor: ["zchor.org", "zchor.org"], vs: ["Virtual Shtetl", "וירטואל שטטל"], ushmm: ["USHMM", "מוזיאון השואה בוושינגטון (USHMM)"], arolsen: ["Arolsen Archives", "ארכיון ארולסן"], jvl: ["Jewish Virtual Library", "Jewish Virtual Library"], jdc: ["JDC Archives", "ארכיון הג'וינט"], ostr: ["Jews of Ostrowiec", "Jews of Ostrowiec"], ehri: ["EHRI Portal", "פורטל EHRI"], jri: ["JRI-Poland", "JRI-Poland"],
};
const pot = (n: B, id: string): Lk => lk([n[0] + " (" + id + ")", n[1] + " (" + id + ")"], SITE.yvN, YV(id));

const VIDEO = lk(["Video testimony of Zvi Hersh Henick Goldblum (file 12952)", "עדות הווידאו של צבי הירש (הנק) גולדבלום (תיק 12952)"], SITE.yvT, "https://collections.yadvashem.org/en/documents/5730624", ["Video testimony", "עדות וידאו"]);
const YV_TX = lk(["Yad Vashem transcript of the video testimony, file 12952 (O.3), item 5730624; interviewer Ronit Wilder, transcriber Orly Ben Yona", "תמלול עדות הווידאו ביד ושם, תיק 12952 (O.3), פריט 5730624; מראיינת: רונית וילדר, מתמללת: אורלי בן יונה"], SITE.yvT, "https://collections.yadvashem.org/en/documents/5730624", ["Transcript", "תמלול"]);
const YT_SITE: B = ["Yad Vashem Hebrew · YouTube", "יד ושם בעברית · YouTube"];
const YT_URL = "https://www.youtube.com/watch?v=SbfFjg_ZES4";
const YT = lk(["Video testimony of Tzvi Goldblum, 2:38:23, on Yad Vashem's Hebrew YouTube channel", "עדותו של צבי גולדבלום בווידאו, 2:38:23, בערוץ היוטיוב העברי של יד ושם"], YT_SITE, YT_URL, ["Full video on YouTube", "הסרטון המלא ביוטיוב"]);
const ytAt = (s: number, t: B): Lk => lk(t, YT_SITE, YT_URL + "&t=" + s + "s");
const YT_KIN = ytAt(4, ["Video testimony, about 0:04: relatives in Piotrków and Lipno", "עדות וידאו, בסביבות 0:04: קרובים בפיוטרקוב ובליפנו"]);
const YT_UNCLES = ytAt(52, ["Video testimony, about 0:52: father's brothers and sister in Piotrków", "עדות וידאו, בסביבות 0:52: אחי האב ואחותו בפיוטרקוב"]);
const ZAG_REQ = lk(["Judenrat support request T64864, Kalma Guterman, Modrzejowska 31, Oct 1940", "בקשת תמיכה ליודנראט T64864, קלמה גוטרמן, מוג'ז'יובסקה 31, אוקטובר 1940"], ["Zagłębie Records · Sosnowiec", "Zagłębie Records · סוסנוביץ"], "https://zaglebie-records.pages.dev/sosnowiec/requests/?lang=en#/d/T64864", ["Support request T64864", "בקשת תמיכה T64864"]);
const ZAG_LIST = lk(["Środula transfer list no. 12, Feb 1943, rows 149–153", "רשימת ההעברה לשרדולה מס' 12, פברואר 1943, שורות 149–153"], ["Zagłębie Records · Sosnowiec", "Zagłębie Records · סוסנוביץ"], "https://zaglebie-records.pages.dev/sosnowiec/lists/?lang=en#/l/I-12", ["Transfer list no. 12", "רשימת העברה מס' 12"]);
const DORA_LIB = lk(["Liberation of Dora-Mittelbau, 11 April 1945", "שחרור דורה-מיטלבאו, 11 באפריל 1945"], ["USHMM · Holocaust Encyclopedia", "USHMM · האנציקלופדיה של השואה"], "https://encyclopedia.ushmm.org/content/en/timeline-event/holocaust/1942-1945/liberation-of-dora-mittelbau");
const REG = lk(["Survivor registration, cluster 13334233 (form 12770582)", "רישום ניצולים, אשכול 13334233 (טופס 12770582)"], SITE.yvN, YV("13334233"), ["Survivor registration", "רישום ניצולים"]);
const SURV1 = lk(["Record 16953503: the 1999 page Tzvi filed for his sister Rakhel", "רישום 16953503: הדף שמילא צבי ב־1999 לאחותו רחל"], SITE.yvN, YV("16953503"));
const SURV2 = lk(["Record 16955098: the 1999 page Tzvi filed for his brother Yosef", "רישום 16955098: הדף שמילא צבי ב־1999 לאחיו יוסף"], SITE.yvN, YV("16955098"));
const MEM_EN = lk(["Chapters of Horror, English translation (pp. 251–254)", "פרקי אימה, תרגום לאנגלית (עמ' 251–254)"], SITE.sl, "https://www.jewishgen.org/yizkor/lipno1/lip249.html", ["Memoir", "זיכרונות"]);
const MEM_HE = lk(["Chapters of Horror, Hebrew original (PDF)", "פרקי אימה, המקור העברי (PDF)"], SITE.zchor, "https://www.zchor.org/lipno/Chapters_of_Terror.pdf", ["Memoir, Hebrew original", "זיכרונות, המקור העברי"]);
const ZCHOR = lk(["Lipno memorial book on zchor.org", "ספר יזכור ליפנו באתר zchor.org"], SITE.zchor, "https://www.zchor.org/lipno/yizkor.htm");
const SL_TOC = lk(["Sefer Lipno: table of contents", "ספר ליפנו: תוכן העניינים"], SITE.jg, "https://www.jewishgen.org/yizkor/lipno1/lipno1.html");
const NECRO = lk(["Sefer Lipno: necrology (English)", "ספר ליפנו: רשימת הנספים (אנגלית)"], SITE.jg, "https://www.jewishgen.org/yizkor/lipno1/lip297.html");
const NECRO_HE = lk(["Sefer Lipno: necrology (Hebrew PDF)", "ספר ליפנו: רשימת הנספים (PDF בעברית)"], SITE.zchor, "https://www.zchor.org/lipno/lipno_necrology.pdf");
const BUSINESS = lk(["Sefer Lipno: businesses in Lipno", "ספר ליפנו: בתי העסק בליפנו"], SITE.jg, "https://www.jewishgen.org/yizkor/lipno1/lip299.html");
const USHMM_LIST = lk(["Auschwitz–Buchenwald transport list of 26 Jan 1945 (list 20773)", "רשימת המשלוח מאושוויץ לבוכנוולד, 26 בינואר 1945 (רשימה 20773)"], SITE.ushmm, "https://www.ushmm.org/online/hsv/source_view.php?SourceId=20773", ["USHMM transport list", "רשימת המשלוח, USHMM"]);
const USHMM_SEARCH = lk(["Search results within list 20773", "תוצאות חיפוש ברשימה 20773"], SITE.ushmm, "https://www.ushmm.org/online/hsv/person_advance_search.php?MaxPageDocs=200&NameSearch__ParentSourceId=&NameSearch__Query=&NameSearch__SourceId=20773&NameSearch__SourceSrchGrp=&NameSearch__fname=&NameSearch__fname_accuracy=&NameSearch__lname=&NameSearch__lname_accuracy=&NameSearch__lname_maiden=", ["USHMM results", "תוצאות USHMM"]);
const JG_TRANSPORT = lk(["Auschwitz to Buchenwald transport database", "מאגר המשלוח מאושוויץ לבוכנוולד"], SITE.jg, "http://www.jewishgen.org/databases/Holocaust/0161_Auschwitz_Buchenwald_Transport.html", ["JewishGen transport database", "מאגר המשלוח, JewishGen"]);
const AROLSEN_DORA = lk(["Polish Jews at Dora (Nordhausen), 6 June 1945 (DocID 78792190, ref 331000)", "יהודים פולנים בדורה (נורדהאוזן), 6 ביוני 1945 (DocID 78792190, סימוכין 331000)"], SITE.arolsen, "https://collections.arolsen-archives.org/en/document/78792190", ["Arolsen: Dora list, 6 June 1945", "ארולסן: רשימת דורה, 6 ביוני 1945"]);
const WJC = lk(["World Jewish Congress collection file index", "מפתח תיקי אוסף הקונגרס היהודי העולמי"], SITE.jg, "https://www.jewishgen.org/databases/holocaust/0131_index.html");
const AR_BW_URL = "https://collections.arolsen-archives.org/en/search/topic/1-1-5-3_01010503-001-152-499?s=Goldblum%20Hersz";
const AR_DP_URL = "https://collections.arolsen-archives.org/en/search/person/67190698?s=Goldblum%20Ruchla&t=2737647&p=0";
const AR_BW_L = lk(["Buchenwald prisoner file of Hersz Goldblum, no. 121133 (cover and 3 cards)", "תיק האסיר של Hersz Goldblum בבוכנוולד, מס' 121133 (עטיפה ו־3 כרטיסים)"], SITE.arolsen, AR_BW_URL, ["Arolsen: Buchenwald cards", "ארולסן: כרטיסי בוכנוולד"]);
const AR_DP_L = lk(["IRO statistical card of Rachela Goldblum, born 25.5.1923 Sosnowiec (no. 306844)", "כרטיס סטטיסטי של IRO על שם רחלה גולדבלום, ילידת 25.5.1923 בסוסנוביץ (מס' 306844)"], SITE.arolsen, AR_DP_URL, ["Arolsen: Rachela's IRO card", "ארולסן: כרטיס ה־IRO של רחלה"]);
const LIST_B = lk(["Printed list of Auschwitz prisoners, p. 400: B-4954 Goldblum Hersz (scan on record 13334233)", "רשימה מודפסת של אסירי אושוויץ, עמ' 400: B-4954 Goldblum Hersz (סריקה ברישום 13334233)"], SITE.yvN, YV("13334233"), ["Auschwitz list: B-4954", "רשימת אושוויץ: B-4954"]);
const AR_AJDC = lk(["AJDC Location Service, Belsen camp: card for Rachela Goldblum, b. 25.5.23 Sosnowiec, at Gundenstr. 1, Goslar, 9.10.47 (doc. 67190695)", "שירות האיתור של הג'וינט, מחנה בלזן: כרטיס על שם רחלה גולדבלום, ילידת 25.5.23 בסוסנוביץ, ב־Gundenstr. 1, גוסלר, 9.10.47 (מסמך 67190695)"], SITE.arolsen, "https://collections.arolsen-archives.org/en/document/67190695", ["Arolsen: AJDC card, Goslar 1947", "ארולסן: כרטיס הג'וינט, גוסלר 1947"]);
const AR_GOS1 = lk(["Goslar: 'Liste aller z.Zt. bei uns registrierten Juden', p. 1: nos. 47–48, Heniek and Rachela Goldblum", "גוסלר: 'רשימת כל היהודים הרשומים אצלנו כעת', עמ' 1: מס' 47–48, הניק ורחלה גולדבלום"], SITE.arolsen, "https://collections.arolsen-archives.org/en/search/person/78798669", ["Arolsen: Goslar list, p. 1", "ארולסן: רשימת גוסלר, עמ' 1"]);
const AR_GOS3 = lk(["Goslar: the same list retyped, p. 3: nos. 50–52, Heniek, Rachela and Bella-Malka Goldblum (b. 13.4.47 Goslar)", "גוסלר: אותה רשימה בהקלדה חדשה, עמ' 3: מס' 50–52, הניק, רחלה ובלה-מלכה גולדבלום (ילידת 13.4.47 בגוסלר)"], SITE.arolsen, "https://collections.arolsen-archives.org/en/search/person/78798666", ["Arolsen: Goslar list, p. 3", "ארולסן: רשימת גוסלר, עמ' 3"]);
const AR_GOSW = lk(["Jewish Committee in Goslar, list of registered Jews (women), 15.7.46: Rachela Guterman, b. 25.5.23 Sosnowicz", "הוועד היהודי בגוסלר, רשימת היהודים הרשומים (נשים), 15.7.46: רחלה גוטרמן, ילידת 25.5.23 בסוסנוביץ"], SITE.arolsen, "https://collections.arolsen-archives.org/en/search/person/78798734", ["Arolsen: Goslar committee list, 1946", "ארולסן: רשימת הוועד בגוסלר, 1946"]);
const AR_INQ = lk(["Arolsen Archives: inquiries from relatives", "ארכיון ארולסן: פניות של קרובי משפחה"], SITE.arolsen, "https://arolsen-archives.org/en/search-explore/inquiries/", ["Arolsen: send an inquiry", "ארולסן: שליחת פנייה"]);
const AR_INV = lk(["Arolsen DP camp inventory: Bergen-Belsen DP camp (AC 2512) and Glyn Hughes Hospital, Hohne, both listed under DPACS 45", "מפתח מחנות העקורים של ארולסן: מחנה העקורים ברגן-בלזן (AC 2512) ובית החולים גלין יוז בהונה, שניהם תחת DPACS 45"], SITE.arolsen, "https://dpcampinventory.its-arolsen.org/", ["Arolsen DP camp inventory", "מפתח מחנות העקורים, ארולסן"]);
const USHMM_BB = lk(["Bergen-Belsen Displaced Persons Camp (Holocaust Encyclopedia)", "מחנה העקורים ברגן-בלזן (האנציקלופדיה של השואה)"], SITE.ushmm, "https://encyclopedia.ushmm.org/content/en/article/bergen-belsen-displaced-persons-camp", ["USHMM: Bergen-Belsen DP camp", "USHMM: מחנה העקורים ברגן-בלזן"]);
const AR_BB = lk(["Arolsen: search 'Goldblum Bergen-Belsen' (the inventory cites Belsen and Hohne hospital lists, Dok-ID 81967338–81969137)", "ארולסן: חיפוש 'Goldblum Bergen-Belsen' (המפתח מפנה לרשימות בלזן ובית החולים בהונה, Dok-ID 81967338–81969137)"], SITE.arolsen, "https://collections.arolsen-archives.org/en/search?s=Goldblum%20Bergen-Belsen", ["Arolsen: Belsen DP lists", "ארולסן: רשימות בלזן"]);
const DPACS_L = lk(["UNRRA, assembly centres and DPACS numbers in the British zone (German)", "UNRRA, מרכזי קליטה ומספרי DPACS באזור הבריטי (גרמנית)"], ["Lagerpost.Info", "Lagerpost.Info"], "https://fuchs-online.com/Lagerpost.Info/Unrra.htm", ["Lagerpost.Info: DPACS", "Lagerpost.Info: DPACS"]);
const ISA_OLIM = lk(["Israel State Archives: immigrant lists 1919–1975, searchable by name", "ארכיון המדינה: רשימות עולים 1919–1975, חיפוש לפי שם"], ["Israel State Archives", "ארכיון המדינה"], "https://www.archives.gov.il/%d7%90%d7%95%d7%a6%d7%a8%d7%95%d7%aa-%d7%94%d7%90%d7%a8%d7%9b%d7%99%d7%95%d7%9f/%d7%97%d7%a7%d7%a8-%d7%a9%d7%95%d7%a8%d7%a9%d7%99%d7%9d/%d7%a8%d7%a9%d7%99%d7%9e%d7%95%d7%aa-%d7%a2%d7%95%d7%9c%d7%99%d7%9d/", ["Israel State Archives: immigrant lists", "ארכיון המדינה: רשימות עולים"]);
const ISA_1949 = lk(["Israel State Archives: immigrant list files by month and ship (1949 included)", "ארכיון המדינה: תיקי רשימות עולים לפי חודש ואונייה (כולל 1949)"], ["Israel State Archives", "ארכיון המדינה"], "https://catalog.archives.gov.il/site/chapter/olim-l/", ["Israel State Archives: 1949 lists", "ארכיון המדינה: רשימות 1949"]);
const MH_IIL = lk(["MyHeritage, Israel Immigrant Lists: Tzvi Goldblum, arrived 19 Aug 1949 on the ship Anna Marie, with Rachel and Bela Goldblum (list published 1949, p. 115)", "MyHeritage, רשימות העולים לישראל: צבי גולדבלום, הגיע ב־19 באוגוסט 1949 באונייה אנה מרי, עם רחל ובלה גולדבלום (רשימה שפורסמה ב־1949, עמ' 115)"], ["MyHeritage", "MyHeritage"], "https://www.myheritage.co.il/research/collection/israel-immigration-lists/colid-11018?itemId=506030-&action=showRecord&recordTitle=%D7%A6%D7%91%D7%99+%D7%92%D7%95%D7%9C%D7%93%D7%91%D7%9C%D7%95%D7%9D&perm_id=T_78t1b4607bom182e_c12beb17e46ux848", ["MyHeritage: immigrant list record", "MyHeritage: רישום ברשימת העולים"]);
const BILLION = lk(["BillionGraves: Tzvi Goldblum, 1923 to 12/13 Jan 2007, Netanya, Shikun Vatikim cemetery (record seen through MyHeritage; search the site by name)", "BillionGraves: צבי גולדבלום, 1923 עד 12/13 בינואר 2007, נתניה, בית העלמין שיכון ותיקים (הרישום נצפה דרך MyHeritage; לחפש באתר לפי שם)"], ["BillionGraves", "BillionGraves"], "https://billiongraves.com/", ["BillionGraves", "BillionGraves"]);
const MH_OLIM = lk(["MyHeritage: free index of the Israel immigration lists (announcement, 2023)", "MyHeritage: מפתח חינמי לרשימות העולים (הודעה, 2023)"], ["MyHeritage", "MyHeritage"], "https://magazine.myheritage.com/myheritage-news/myheritage-publishes-exclusive-huge-collection-of-israel-immigration-records/", ["MyHeritage immigration index", "מפתח העולים ב־MyHeritage"]);
const AR_CARDS = lk(["Arolsen: postwar card file", "ארולסן: כרטסת שלאחר המלחמה"], SITE.arolsen, "https://collections.arolsen-archives.org/en/archive/3-1-1-1/?p=1");
const AR_FOLDER = lk(["Arolsen: archive folder 1-1-5-3", "ארולסן: תיק ארכיון 1-1-5-3"], SITE.arolsen, "https://collections.arolsen-archives.org/en/archive/1-1-5-3_01010503-001-153");
const LIPNO_VS = lk(["Lipno: history of the Jewish community", "ליפנו: תולדות הקהילה היהודית"], SITE.vs, "https://sztetl.org.pl/en/towns/l/393-lipno/99-history/137591-history-of-community", ["Virtual Shtetl: Lipno", "וירטואל שטטל: ליפנו"]);
const LIPNO_PINKAS = lk(["Lipno in Pinkas Hakehillot Poland", "ליפנו בפנקס הקהילות, פולין"], SITE.jg, "https://jewishgen.org/yizkor/pinkas_poland/pol4_00262.html");
const LIPNO_JVL = lk(["Lipno", "ליפנו"], SITE.jvl, "https://jewishvirtuallibrary.org/lipno");
const JDC = lk(["JDC Warsaw office files, localities (Lipno is file 452a)", "תיקי משרד הג'וינט בוורשה, יישובים (ליפנו: תיק 452a)"], SITE.jdc, "https://archives.jdc.org/our-collections/finding-aids/warsaw/1939-1941/localities/");
const PIO = lk(["Piotrków Trybunalski community", "קהילת פיוטרקוב טריבונלסקי"], SITE.yv, "https://www.yadvashem.org/communities/piotrkow-trybunalski.html");
const PIO_DEP = lk(["Piotrków Trybunalski: deportations", "פיוטרקוב טריבונלסקי: הגירושים"], SITE.yv, "https://www.yadvashem.org/communities/piotrkow-trybunalski/deportations.html", ["Yad Vashem: Piotrków deportations", "יד ושם: הגירושים מפיוטרקוב"]);
const PIO_PLY = lk(["The plywood factory, Holzwerke Di-Fi, on Bugaj (Piotrków memorial book, pp. 338–346)", "מפעל הדיקט Holzwerke Di-Fi בבוגאי (ספר יזכור פיוטרקוב, עמ' 338–346)"], SITE.jg, "https://www.jewishgen.org/yizkor/Piotrkow/pit338.html");
const OSTR = lk(["The Ostrowiec works camp (Zakłady Ostrowieckie)", "מחנה מפעלי אוסטרובייץ (Zakłady Ostrowieckie)"], SITE.ostr, "https://jewsofostrowiec.com/zaklady-ostrowieckie/", ["Jews of Ostrowiec: the works camp", "יהודי אוסטרובייץ: מחנה המפעלים"]);
const SOS_VS = lk(["Sosnowiec: history of the Jewish community", "סוסנוביץ: תולדות הקהילה היהודית"], SITE.vs, "https://sztetl.org.pl/en/towns/s/451-sosnowiec/99-history/138059-history-of-community", ["Virtual Shtetl: Sosnowiec", "וירטואל שטטל: סוסנוביץ"]);
const SOS_GHETTO = lk(["The Środula ghetto", "גטו שרודולה"], SITE.vs, "https://sztetl.org.pl/en/towns/s/451-sosnowiec/116-sites-of-martyrdom/50989-ghetto-sosnowiec-srodula", ["Virtual Shtetl: Środula ghetto", "וירטואל שטטל: גטו שרודולה"]);
const SOS_STADIUM = lk(["The stadium on Mireckiego Avenue", "האצטדיון בשדרות מירצקיגו"], SITE.vs, "https://sztetl.org.pl/en/towns/s/451-sosnowiec/116-sites-of-martyrdom/50939-stadium-mireckiego-avenue-umschlagplatz", ["Virtual Shtetl: the stadium", "וירטואל שטטל: האצטדיון"]);
const SOS_PINKAS = lk(["Sosnowiec in Pinkas Hakehillot Poland", "סוסנוביץ בפנקס הקהילות, פולין"], SITE.jg, "https://www.jewishgen.org/yizkor/pinkas_poland/pol7_00327.html", ["Pinkas Hakehillot: Sosnowiec", "פנקס הקהילות: סוסנוביץ"]);
const SOS_YIZKOR = lk(["Sefer Sosnowiec (memorial book) translation", "ספר סוסנוביץ (ספר יזכור), תרגום"], SITE.jg, "https://www.jewishgen.org/yizkor/Sosnowiec/Sosnowiec.html");
const JRI_SOS = lk(["JRI-Poland: Sosnowiec vital records project", "JRI-Poland: פרויקט רישומי האוכלוסין של סוסנוביץ"], SITE.jri, "https://jri-poland.org/project/sosnowiec/Vital-Records-Project/");
const JRI_SEARCH = lk(["JRI-Poland search", "חיפוש ב־JRI-Poland"], SITE.jri, "https://jri-poland.org/search/");
const ZAG = lk(["Pinkas Zagłębie necrology", "רשימת הנספים בפנקס זגלמביה"], SITE.jg, "https://jewishgen.org/Yizkor/Zaglembia/zagnec.html");
const FORT = lk(["Fortunoff testimony HVT-996, 'Rachel R.'", "עדות פורטונוף HVT-996, 'Rachel R.'"], SITE.ehri, "https://portal.ehri-project.eu/units/us-005583-hvt_0996");
const BEDZIN = lk(["Będzin memorial book, Gutman families", "ספר יזכור בנדין, משפחות גוטמן"], SITE.jg, "https://jewishgen.org/yizkor/bedzin/bed403.html");
const AHARON = pot(["Aharon Eliahu Goldblum", "אהרן אליהו גולדבלום"], "980847");
const ARON2 = pot(["Aron / Aharon Goldblum", "אהרן גולדבלום"], "929374");
const BELA = pot(["Bela Malka Goldblum, née Hershkorn", "בלה מלכה גולדבלום לבית הרשקורן"], "987797");
const BELLA2 = pot(["Bella Goldblum, filed by her son Tzvi", "בלה גולדבלום, מילא בנה צבי"], "348722");
const BOLEK = pot(["Dov David (Bolek) Goldblum", "דב דוד (בולק) גולדבלום"], "14805638");
const SHOSHANA = pot(["Shoshana Goldblum", "שושנה גולדבלום"], "1022533");
const RAKHEL = pot(["Rakhel Goldblum, Tzvi's sister", "רחל גולדבלום, אחותו של צבי"], "987794");
const YOSEF = pot(["Yosef Goldblum", "יוסף גולדבלום"], "13765527");
const BEN1 = pot(["Beniamin Goldblum", "בנימין גולדבלום"], "8914435");
const BEN2 = pot(["Beniamin Goldblum", "בנימין גולדבלום"], "993800");
const NIKHA = pot(["Nikha Goldblum", "ניחה גולדבלום"], "14887324");
const KALMAN = pot(["Kalman Guterman", "קלמן גוטרמן"], "490411");
const DAVID = pot(["David Guterman", "דוד גוטרמן"], "8770614");
const KAROLA = pot(["Karola Guterman", "קרולה גוטרמן"], "8770613");
const MALKA = pot(["Malca / Malka Guterman", "מלכה גוטרמן"], "1997012");
const RYSZA = pot(["Rysza Goldblum, 1945 survivor list", "Rysza גולדבלום, רשימת ניצולים 1945"], "6140516");
const RGUTMAN = pot(["Rakhel Gutman", "רחל גוטמן"], "8929279");
// JewishGen and JRI-Poland result pages are POST-only, so these link to the search start pages and cite the database and entry.
const JGDB = "https://www.jewishgen.org/databases/";
const JRIDB = "https://legacy.jri-poland.org/jriplweb-legacy.htm";
const JRI_ARON = lk(["JRI-Poland index: Aron Eliiasz Goldblum, birth 1893, Piotrków Trybunalski, akta 106 (Piotrków Trybunalski PSA Births/Marriages/Deaths 1889–1904)", "אינדקס JRI-Poland: Aron Eliiasz Goldblum, לידה 1893, פיוטרקוב טריבונלסקי, אקט 106 (ארכיון המדינה הפולני, פיוטרקוב טריבונלסקי, לידות/נישואים/פטירות 1889–1904)"], SITE.jri, JRIDB, ["JRI-Poland: Aron Eliiasz Goldblum, 1893 (akta 106)", "JRI-Poland: Aron Eliiasz Goldblum, 1893 (אקט 106)"]);
const JG_PN = lk(["JewishGen Holocaust database: Pinkas HaNitzolim I, p. 108 (Hersz Goldblum, liberated at Camp Dora)", "מאגר השואה של JewishGen: פנקס הניצולים א', עמ' 108 (Hersz Goldblum, שוחרר במחנה דורה)"], SITE.jg, JGDB, ["Pinkas HaNitzolim I, p. 108", "פנקס הניצולים א', עמ' 108"]);
const JG_SP = lk(["JewishGen Holocaust database: Sharit haPlatah, Nordhausen (ID 1850, p. 99, line 141)", "מאגר השואה של JewishGen: שארית הפליטה, נורדהאוזן (מס' 1850, עמ' 99, שורה 141)"], SITE.jg, JGDB, ["Sharit haPlatah, Nordhausen", "שארית הפליטה, נורדהאוזן"]);
const JG_VILNA = lk(["JDC Vilna refugee list, via JewishGen: Wólf Ber Goldblum, b. 1919, Lipno", "רשימת הפליטים של הג'וינט בווילנה, דרך JewishGen: Wólf Ber Goldblum, יליד 1919, ליפנו"], SITE.jg, JGDB);
const JRI_MON = lk(["JRI-Poland index: Monitor Polski 143/5/1946, Sosnowiec District Court (Sąd Okręgowy w Sosnowcu) notice concerning Ruchla Guterman", "אינדקס JRI-Poland: Monitor Polski 143/5/1946, הודעת בית המשפט המחוזי בסוסנוביץ (Sąd Okręgowy w Sosnowcu) בעניין Ruchla Guterman"], SITE.jri, JRIDB, ["Monitor Polski 1946: Ruchla Guterman", "Monitor Polski 1946: Ruchla Guterman"]);
const JRI_LIPNO = lk(["JRI-Poland: Lipno search for Goldblum and Hershkorn", "JRI-Poland: חיפוש גולדבלום והרשקורן בליפנו"], SITE.jri, JRIDB);

type Tab = "home" | "tzvi" | "rachel" | "tree" | "timeline" | "map" | "sources";
const TABS: { key: Tab; l: B; col: string }[] = [
  { key: "home", l: ["Home", "בית"], col: C.goldblum },
  { key: "tzvi", l: ["Tzvi", "צבי"], col: C.goldblum },
  { key: "rachel", l: ["Rachel", "רחל"], col: C.guterman },
  { key: "tree", l: ["Family tree", "עץ המשפחה"], col: C.next },
  { key: "timeline", l: ["Timeline", "ציר הזמן"], col: C.ghetto },
  { key: "map", l: ["Map", "מפה"], col: C.israel },
  { key: "sources", l: ["Documents & sources", "מסמכים ומקורות"], col: C.confirmed },
];

const MEMORY: { n: B; r: B; f: B; side: "g" | "t"; possible?: boolean }[] = [
  { n: ["Aharon Eliahu Goldblum", "אהרן אליהו גולדבלום"], r: ["Tzvi's father", "אביו של צבי"], f: ["Treblinka, 1942", "טרבלינקה, 1942"], side: "g" },
  { n: ["Bela Malka Goldblum", "בלה מלכה גולדבלום"], r: ["Tzvi's mother", "אמו של צבי"], f: ["Treblinka, 1942", "טרבלינקה, 1942"], side: "g" },
  { n: ["Dov David (Bolek)", "דב דוד (בולק)"], r: ["Tzvi's brother", "אחיו של צבי"], f: ["1942", "1942"], side: "g" },
  { n: ["Shoshana", "שושנה"], r: ["Tzvi's sister", "אחותו של צבי"], f: ["Auschwitz, 1942", "אושוויץ, 1942"], side: "g" },
  { n: ["Rakhel", "רחל"], r: ["Tzvi's sister", "אחותו של צבי"], f: ["Treblinka, 1942", "טרבלינקה, 1942"], side: "g" },
  { n: ["Yosef", "יוסף"], r: ["Tzvi's brother", "אחיו של צבי"], f: ["1944", "1944"], side: "g" },
  { n: ["Beniamin", "בנימין"], r: ["Tzvi's brother, 11", "אחיו של צבי, בן 11"], f: ["Treblinka, 1942", "טרבלינקה, 1942"], side: "g" },
  { n: ["Nikha", "ניחה"], r: ["Tzvi's sister, 6", "אחותו של צבי, בת 6"], f: ["Treblinka, 1942", "טרבלינקה, 1942"], side: "g" },
  { n: ["Kalman Guterman", "קלמן גוטרמן"], r: ["Rachel's father", "אביה של רחל"], f: ["Auschwitz, 1941", "אושוויץ, 1941"], side: "t" },
  { n: ["David Guterman", "דוד גוטרמן"], r: ["Rachel's brother, 17", "אחיה של רחל, בן 17"], f: ["Auschwitz", "אושוויץ"], side: "t" },
  { n: ["Karola Guterman", "קרולה גוטרמן"], r: ["Rachel's sister, 11", "אחותה של רחל, בת 11"], f: ["Auschwitz", "אושוויץ"], side: "t" },
  { n: ["Malka Guterman", "מלכה גוטרמן"], r: ["Rachel's mother", "אמה של רחל"], f: ["Auschwitz, 1944", "אושוויץ, 1944"], side: "t" },
];

const PLACES: { key: string; l: B }[] = [
  { key: "lipno", l: ["Lipno", "ליפנו"] }, { key: "piotrkow", l: ["Piotrków Trybunalski", "פיוטרקוב טריבונלסקי"] }, { key: "border", l: ["Soviet–Polish border", "הגבול הסובייטי-פולני"] }, { key: "treblinka", l: ["Treblinka", "טרבלינקה"] }, { key: "ostrowiec", l: ["Ostrowiec", "אוסטרובייץ"] }, { key: "chrzanow", l: ["Chrzanów", "חז'נוב"] }, { key: "sosnowiec", l: ["Sosnowiec", "סוסנוביץ"] }, { key: "auschwitz", l: ["Auschwitz-Birkenau", "אושוויץ-בירקנאו"] }, { key: "buchenwald", l: ["Buchenwald", "בוכנוולד"] }, { key: "nordhausen", l: ["Nordhausen (Dora)", "נורדהאוזן (דורה)"] }, { key: "germany", l: ["Germany, after the war", "גרמניה, אחרי המלחמה"] }, { key: "israel", l: ["Israel", "ישראל"] },
];
const PL = (k: string): B => (PLACES.find((p) => p.key === k) || { l: [k, k] as B }).l;

type Stop = { place: string; dates: B; col: string; phase: B; points: B[]; links: Lk[] };
const ROUTE: Stop[] = [
  { place: "lipno", dates: ["1923–1939", "1923–1939"], col: C.goldblum, phase: ["Home", "בית"], points: [
    ["Born on 23 September 1923 to Aharon Eliahu and Bela Malka Goldblum.", "נולד ב־23 בספטמבר 1923 לאהרן אליהו ולבלה מלכה גולדבלום."],
    ["A large, religious, Zionist family; Tzvi was in the Hanoar Hatzioni youth movement and a Maccabi gymnast.", "משפחה גדולה, דתית וציונית; צבי היה חבר בתנועת הנוער הציוני ומתעמל ב'מכבי'."],
    ["Forced labour began in September 1939. In the memoir, the Jewish men were gathered at the football ground and shot at, and days later the synagogue near his home was set on fire.", "עבודת הכפייה החלה בספטמבר 1939. לפי הזיכרונות, הגברים היהודים רוכזו במגרש הכדורגל ונורו, וכעבור ימים הוצת בית הכנסת הסמוך לביתו."],
  ], links: [REG, VIDEO, YT, MEM_EN] },
  { place: "piotrkow", dates: ["Late 1939–summer 1943", "סוף 1939 – קיץ 1943"], col: C.ghetto, phase: ["Ghetto", "גטו"], points: [
    ["The family went to Piotrków, where his father's family lived, and lived in the ghetto with relatives.", "המשפחה עברה לפיוטרקוב, שם גרה משפחת אביו, וחיה בגטו עם קרובים."],
    ["In 1940 Tzvi was taken with his elder brother, Yosef, to dig at a camp near Lublin on the Soviet–Polish border, for about a year, and came back (video, 0:59:00 to 1:08:00). In 1941 he worked in a plywood factory, as helper to the man who sharpens the blades.", "ב־1940 נלקח צבי עם אחיו הגדול יוסף לחפור במחנה ליד לובלין בגבול הסובייטי-פולני, כשנה, וחזר (סרטון, 0:59:00 עד 1:08:00). ב־1941 עבד במפעל לדיקט, כעוזר לאיש שמשחיז את הלהבים."],
    ["His parents, his sister Rakhel and his younger siblings Beniamin and Nikha were murdered at Treblinka in 1942; the main deportation from Piotrków ran 14–21 October 1942.", "הוריו, אחותו רחל ואחיו הצעירים בנימין וניחה נרצחו בטרבלינקה ב־1942; הגירוש הגדול מפיוטרקוב התקיים ב־14–21 באוקטובר 1942."],
    ["The last work block was deported in July 1943.", "גוש העבודה האחרון גורש ביולי 1943."],
    ["In the video (1:09:56, 1:13:00): in 1941 his parents, two sisters and a little brother are at home; his mother's father has died and is buried in Piotrków. Tzvi gives no date for the liquidation: he was held at his workplace for several days and came back to ruins.", "בסרטון (1:09:56, 1:13:00): ב־1941 בבית הוריו, שתי אחיות ואח קטן; אבי אמו נפטר ונקבר בפיוטרקוב. צבי אינו נותן תאריך לחיסול: הוא הוחזק במקום עבודתו כמה ימים וחזר לחורבות."],
  ], links: [VIDEO, YT, MEM_EN, PIO, PIO_DEP, PIO_PLY] },
  { place: "ostrowiec", dates: ["Summer 1943–summer 1944", "קיץ 1943 – קיץ 1944"], col: C.ghetto, phase: ["Forced labour", "עבודת כפייה"], points: [
    ["Forced labour at the Goering railroad car factory.", "עבודת כפייה במפעל קרונות הרכבת של גרינג."],
    ["The Ostrowiec camp ran from 1 April 1943 until 3 August 1944, when its prisoners were sent to Auschwitz.", "מחנה אוסטרובייץ פעל מ־1 באפריל 1943 עד 3 באוגוסט 1944, אז נשלחו אסיריו לאושוויץ."],
    ["The memoir places the car factory at Auschwitz. In the video (1:21:34) Tzvi himself places the Hermann Göring factory here, and says his own work was building and repairing furnaces from fire-bricks, with his brother.", "הזיכרונות ממקמים את מפעל הקרונות באושוויץ. בסרטון (1:21:34) צבי עצמו ממקם כאן את מפעל הרמן גרינג, ואומר שעבודתו הייתה בנייה ותיקון של תנורים מלבני שמוט, עם אחיו."],
  ], links: [VIDEO, YT, OSTR] },
  { place: "auschwitz", dates: ["Summer 1944–Jan 1945", "קיץ 1944 – ינואר 1945"], col: C.murdered, phase: ["Camp", "מחנה"], points: [
    ["Forced labour at Buna.", "עבודת כפייה בבונה."],
    ["In November 1944 the French block elder, Marcel, pulled him out of a line of naked prisoners at a selection (video, 1:45:00). His brother had been taken away days earlier and he never saw him again. No escape attempt is heard in the video.", "בנובמבר 1944 ראש הבלוק הצרפתי, מרסל, משך אותו משורת אסירים ערומים בסלקציה (סרטון, 1:45:00). אחיו נלקח כמה ימים קודם והוא לא ראה אותו עוד. בסרטון לא נשמע ניסיון בריחה."],
    ["At the last selection, at the end of 1944, an SS man pulled him out of line, then called another prisoner with an identical number instead.", "בסלקציה האחרונה, בסוף 1944, איש אס־אס הוציא אותו מהשורה, ואז קרא במקומו לאסיר אחר בעל מספר זהה."],
    ["A printed list of Auschwitz prisoners gives 'B-4954 Goldblum Hersz', born 23.09.1923 in Lipno, evacuated to Buchenwald on 26.01.1945. Many of the men listed around him came from Ostrowiec, which fits his path. Probably him.", "ברשימה מודפסת של אסירי אושוויץ: 'B-4954 Goldblum Hersz', יליד 23.09.1923 בליפנו, פונה לבוכנוולד ב־26.01.1945. רבים מהרשומים סביבו הגיעו מאוסטרובייץ, וזה תואם את דרכו. כנראה הוא."],
  ], links: [VIDEO, YT, REG, MEM_EN, LIST_B] },
  { place: "buchenwald", dates: ["Jan–Feb 1945", "ינואר–פברואר 1945"], col: C.murdered, phase: ["Camp", "מחנה"], points: [
    ["Evacuated in January 1945, on foot and then in open wagons from Gleiwitz through Czechoslovakia.", "פונה בינואר 1945, ברגל ואחר כך בקרונות פתוחים מגלייביץ דרך צ'כוסלובקיה."],
    ["A 'Goldblum, Hersz', born 23 Sep 1923 in Lipno, is on the 26 Jan 1945 transport list from Auschwitz to Buchenwald; the JewishGen Holocaust database has the same entry (JG0161). Very likely him; the list agrees with the family's date, 23 September 1923.", "'Goldblum, Hersz', יליד 23 בספטמבר 1923 בליפנו, מופיע ברשימת המשלוח מאושוויץ לבוכנוולד מ־26 בינואר 1945; אותו רישום מופיע במאגר השואה של JewishGen (JG0161). כמעט בוודאות הוא; הרשימה תואמת את תאריך המשפחה, 23 בספטמבר 1923."],
    ["In the video (2:01:00 to 2:15:00): the march to Gleiwitz, then a train to Prague with 120 or more to a wagon. At Buchenwald he stays only a week or two, and is sent out on a transport that US planes attack.", "בסרטון (2:01:00 עד 2:15:00): הצעדה לגלייביץ, ואחר כך רכבת לפראג עם 120 איש ויותר בקרון. בבוכנוולד הוא שוהה שבוע או שבועיים בלבד, ונשלח בטרנספורט שמטוסים אמריקאיים תוקפים."],
    ["He worked in mines outside the camp. An American air raid hit his train and wounded his left elbow.", "עבד במכרות מחוץ למחנה. הפצצה אמריקאית פגעה ברכבת שלו ופצעה את מרפקו השמאלי."],
    ["His Buchenwald cards in the Arolsen Archives give prisoner no. 121133, a Polish Jew, occupation 'Schlosser' (locksmith or fitter), born 23.9.23 in Lipno, admitted on 26.1.45 from KL Auschwitz. He signed the property card 'Goldblum Hersz'. Probably him, on the same basis as the transport list.", "כרטיסי בוכנוולד שלו בארכיון ארולסן: אסיר מס' 121133, יהודי פולני, מקצוע 'Schlosser' (מסגר), יליד 23.9.23 בליפנו, נקלט ב־26.1.45 ממחנה אושוויץ. על כרטיס החפצים חתם 'Goldblum Hersz'. כנראה הוא, מאותו נימוק כמו רשימת המשלוח."],
  ], links: [VIDEO, YT, MEM_EN, USHMM_LIST, USHMM_SEARCH, JG_TRANSPORT, AR_BW_L] },
  { place: "nordhausen", dates: ["Spring 1945–28 Apr 1945", "אביב 1945 – 28 באפריל 1945"], col: C.survived, phase: ["Liberation", "שחרור"], points: [
    ["Treated in the camp hospital with his friend Michael Bar, who later lived in Canada.", "טופל בבית החולים של המחנה יחד עם חברו מיכאל בר, שחי לימים בקנדה."],
    ["In the video (2:15:49 to 2:19:00) a bullet wounded him when US planes attacked the convoy; a Polish orderly at Dora-Nordhausen treated him once he learned Tzvi was Jewish. He does not mention Michael Bar.", "בסרטון (2:15:49 עד 2:19:00) כדור פצע אותו כשמטוסים אמריקאיים תקפו את השיירה; אח פולני בדורה-נורדהאוזן טיפל בו כשגילה שצבי יהודי. הוא אינו מזכיר את מיכאל בר."],
    ["Liberated by the US Army; his registration and the video (2:19:00) give 28 April 1945, while US sources date the liberation of Dora and Nordhausen to 11 April.", "שוחרר בידי הצבא האמריקאי; ברישום שלו ובסרטון (2:19:00) מופיע 28 באפריל 1945, ואילו מקורות אמריקאיים מתארכים את שחרור דורה ונורדהאוזן ל־11 באפריל."],
    ["Two postwar survivor lists name a Hersz Goldblum, born 23 Sep 1923 in Lipno: Pinkas HaNitzolim I (p. 108), liberated at Camp Dora, and Sharit haPlatah, at Nordhausen (ID 1850, p. 99, line 141). Very likely him; like the transport list, they give September.", "שתי רשימות ניצולים מאחרי המלחמה מזכירות את Hersz Goldblum, יליד 23 בספטמבר 1923 בליפנו: פנקס הניצולים א' (עמ' 108), שוחרר במחנה דורה, ושארית הפליטה, בנורדהאוזן (מס' 1850, עמ' 99, שורה 141). כמעט בוודאות הוא; כמו רשימת המשלוח, גם הן נותנות ספטמבר."],
    ["A 6 June 1945 list of Polish Jews at Dora may include him; it has not been searched yet.", "ייתכן שהוא מופיע ברשימת יהודים פולנים בדורה מ־6 ביוני 1945; הרשימה טרם נבדקה."],
  ], links: [REG, VIDEO, YT, MEM_EN, JG_PN, JG_SP, AROLSEN_DORA, DORA_LIB] },
  { place: "germany", dates: ["1945–1949", "1945–1949"], col: C.survived, phase: ["After the war", "אחרי המלחמה"], points: [
    ["Stayed in Germany after liberation. The family lived in Goslar, in the British zone (Lower Saxony): Rachel is on the Jewish Committee list there in July 1946, and Heniek, Rachela and baby Bella-Malka are on the Goslar list of registered Jews in 1947. Gidon confirms that Goslar is the town the family remembers (records and family account).", "נשאר בגרמניה אחרי השחרור. המשפחה גרה בגוסלר, באזור הבריטי (סקסוניה התחתונה): רחל רשומה ברשימת הוועד היהודי שם ביולי 1946, והניק, רחלה והתינוקת בלה-מלכה רשומים ברשימת היהודים של גוסלר ב־1947. גדעון מאשר שגוסלר הוא השם שהמשפחה זוכרת (רישומים ועדות המשפחה)."],
    ["Where exactly he and Rachel met is still open: the family remembers a DP camp. Records link them to the Belsen camp: the Joint's Location Service at Belsen made a card for Rachela in Goslar in Oct 1947, and her 1949 IRO card reads '45, DPACS, Holme', probably DPACS 45, Bergen-Belsen (Hohne).", "היכן בדיוק נפגשו הוא ורחל עדיין פתוח: המשפחה זוכרת מחנה עקורים. הרישומים קושרים אותם למחנה בלזן: שירות האיתור של הג'וינט בבלזן הכין כרטיס לרחלה בגוסלר באוקטובר 1947, ובכרטיס ה־IRO שלה מ־1949 כתוב '45, DPACS, Holme', כנראה DPACS 45, ברגן-בלזן (הונה)."],
    ["In the video (2:24:46 to 2:29:44) he says he avoided camps and lived in a hotel for freed prisoners, in a town he does not name, where he met his wife, from Sosnowiec. He is the only survivor of his family, as far as he knows.", "בסרטון (2:24:46 עד 2:29:44) הוא אומר שנמנע ממחנות וגר במלון לאסירים משוחררים, בעיירה שאת שמה אינו נוקב, שם הכיר את אשתו, מסוסנוביץ. עד כמה שהוא יודע, הוא הניצול היחיד של משפחתו."],
  ], links: [AR_GOS3, AR_GOSW, AR_AJDC, AR_DP_L, AR_INV, VIDEO, YT] },
  { place: "israel", dates: ["From 1949", "מ־1949"], col: C.israel, phase: ["New life", "חיים חדשים"], points: [
    ["Came to Israel in 1949 with his wife and daughter, who by the family account was Bela. Their second daughter, Avivit, Gidon's mother, was born in Israel in 1956 (family account).", "עלה לישראל ב־1949 עם אשתו ובתו, שלפי המשפחה הייתה בלה. בתם השנייה, אביבית, אמו של גדעון, נולדה בישראל ב־1956 (לפי המשפחה)."],
    ["Wrote Chapters of Horror for the Lipno memorial book (1988) and recorded a video testimony on 31 May 2006.", "כתב את 'פרקי אימה' לספר היזכור של ליפנו (1988) והקליט עדות וידאו ב־31 במאי 2006."],
    ["In the video (2:30:07 to 2:37:23): a month's wait at Haifa, a transit camp, Pardesiya, then Netanya. A small grocery, a bookkeeping course, and a career at Bank Hapoalim from clerk to head of the foreign-currency department. Two daughters, six grandchildren and three great-grandchildren in 2006.", "בסרטון (2:30:07 עד 2:37:23): המתנה של חודש בחיפה, מחנה מעבר, פרדסיה ואחר כך נתניה. מכולת קטנה, קורס הנהלת חשבונות וקריירה בבנק הפועלים מפקיד ועד מנהל מחלקת מט״ח. שתי בנות, שישה נכדים ושלושה נינים ב־2006."],
  ], links: [VIDEO, YT, MEM_EN] },
];
const RACHEL_ROUTE: { place: string; dates: B; col: string; phase: B }[] = [
  { place: "sosnowiec", dates: ["Before the war", "לפני המלחמה"], col: C.guterman, phase: ["Home", "בית"] },
  { place: "unknown", dates: ["1939–1945", "1939–1945"], col: C.unknown, phase: ["Not yet known", "עדיין לא ידוע"] },
  { place: "germany", dates: ["After the war", "אחרי המלחמה"], col: C.survived, phase: ["Goslar; Bela 1947; civil marriage 26 Mar 1949", "גוסלר; בלה 1947; נישואים אזרחיים 26.3.1949"] },
  { place: "israel", dates: ["From 1949", "מ־1949"], col: C.israel, phase: ["New life", "חיים חדשים"] },
];

const TESTIMONY: [string, B, B][] = [
  ["0:00:00", ["The interview opens: 31 May 2006, with Mr Tzvi Goldblum, born in Lipno, Poland, in 1923.", "הראיון נפתח: 31 במאי 2006, עם מר צבי גולדבלום, יליד ליפנו, פולין, 1923."], ["Confirms the date and the town", "מאשר את התאריך והעיר"]],
  ["0:00:18", ["His birth date. In the transcript he says 'I was born on 23.9.1923', that is, 23 September 1923. The auto-captions garble the day and month, so the date is best checked by ear.", "תאריך הלידה שלו. בתמלול הוא אומר ׳נולדתי ב־23.9.1923׳, כלומר 23 בספטמבר 1923. הכתוביות האוטומטיות משבשות את היום והחודש, ולכן כדאי לוודא את התאריך באוזן."], ["Confirmed by the family (Gidon, Dec 2026): 23 September 1923. The Yad Vashem catalogue and his survivor registration give 23 October 1923 (23/10/1923). September matches the wartime lists, including the 26 Jan 1945 transport list", "מאומת לפי המשפחה (גדעון, דצמבר 2026): 23 בספטמבר 1923. קטלוג יד ושם ורישום הניצולים נותנים 23 באוקטובר 1923 (23/10/1923). ספטמבר תואם את הרשימות מימי המלחמה, כולל רשימת המשלוח מ־26 בינואר 1945"]],
  ["0:00:24", ["A family of nine: his parents, his mother's father and six children. Traditional and Zionist, 'Mizrachi' and not haredi: asked whether his mother covered her hair, he says 'not necessarily'; the home was kosher, and the children went with their father to synagogue on Friday evening.", "משפחה של תשע נפשות: הוריו, אבי אמו ושישה ילדים. מסורתית וציונית, ׳מזרחי׳ ולא חרדית: נשאל אם אמו כיסתה את ראשה והשיב ׳לאו דווקא׳; הבית היה כשר, והילדים הלכו עם אביהם לבית הכנסת בליל שישי."], ["New", "חדש"]],
  ["0:02:44", ["His parents. His father was Aharon Eliyahu Goldblum; his mother, in the transcript, 'Beyla Feiga', née Hershorn (spelled הרשהורן).", "הוריו. אביו היה אהרן אליהו גולדבלום; אמו, בתמלול, ׳ביילה פייגה׳ לבית הרשהורן (כך בכתיב התמלול)."], ["Father confirmed. Mother: he says 'Beyla Feiga', while his pages and the family say Bela Malka (open whether she had two names); the maiden name is confirmed", "האב מאומת. האם: הוא אומר ׳ביילה פייגה׳, ואילו דפי העד שלו והמשפחה אומרים בלה מלכה (פתוח אם היו לה שני שמות); שם הנעורים מאומת"]],
  ["0:02:55", ["His siblings, as he lists them: Yosef (eldest), Dov 'Bolek', Rakhel, himself (Hersh, Henek), Beniamin and, last, Nakhche, whose face he says he no longer remembers (she was about five or six).", "אחיו, כפי שהוא מונה אותם: יוסף (הגדול), דוב ׳בולק׳, רחל, הוא עצמו (הרש, הניק), בנימין ואחרונה נחצ׳ה, שאת פניה הוא אומר שאינו זוכר עוד (הייתה בת חמש או שש בערך)."], ["Confirmed by the transcript: six children, so no Shoshana", "מאושר בתמלול: שישה ילדים, ולכן אין שושנה"]],
  ["0:04:09", ["His mother's father was Avraham Yitzhak Hershkorn (spelled הרשהורן in the transcript). He knew neither grandmother. His father's brothers and sister lived in Piotrków; on his mother's side there were two aunts, an uncle and cousins in Lipno.", "אבי אמו היה אברהם יצחק הרשקורן (בתמלול: הרשהורן). הוא לא הכיר אף סבתא. אחיו ואחותו של אביו גרו בפיוטרקוב; מצד אמו היו שתי דודות, דוד ובני דודים בליפנו."], ["New. The surname matches the mother's maiden name", "חדש. שם המשפחה תואם לשם הנעורים של האם"]],
  ["0:11:07", ["His father was a goldsmith and watch repairer, with a shop at the front of the home. The family was comfortable until the First World War, and 'average plus' afterwards.", "אביו היה צורף ומתקן שעונים, עם חנות בחזית הבית. המשפחה הייתה במצב טוב עד מלחמת העולם הראשונה, ו׳ממוצע פלוס׳ אחריה."], ["Confirms his father's trade (goldsmith; watchmaker in the memoir)", "מאשר את מקצוע האב (צורף; שען בזיכרונות)"]],
  ["0:12:26", ["Yiddish with his parents, Polish with his siblings and friends; he could not read Yiddish.", "יידיש עם הוריו, פולנית עם אחיו וחבריו; הוא לא ידע לקרוא יידיש."], ["New", "חדש"]],
  ["0:16:00", ["He went to a Polish state school (seven grades), not a Jewish one, and to a cheder in the afternoons from about the age of six or seven; then the commercial school, where he was due to start a new year on 1 September 1939.", "הוא למד בבית ספר ממלכתי פולני (שבע כיתות), לא יהודי, ובחדר אחר הצהריים מגיל שש או שבע בערך; אחר כך בבית הספר המסחרי, שבו היה אמור להתחיל שנת לימודים חדשה ב־1 בספטמבר 1939."], ["New", "חדש"]],
  ["0:17:59", ["1936: when Marshal Piłsudski dies, a classmate who sits next to him warns him, 'now we will show you Jews'. At a school-leaving party a Polish girl refuses to dance with a Jewish boy, a brawl starts and all the Jews leave. Classmates were not 'friends in our sense', but he knew of no stone-throwing or assaults.", "1936: כשהמרשל פילסודסקי מת, בן כיתה שיושב לידו מזהיר אותו: ׳עכשיו נראה לכם, יהודים׳. במסיבת סיום בית הספר בחורה פולנייה מסרבת לרקוד עם בחור יהודי, פורצת מהומה וכל היהודים עוזבים. בני הכיתה לא היו ׳חברים במושג שלנו׳, אך הוא אינו יודע על יידוי אבנים או על תקיפות."], ["New", "חדש"]],
  ["0:21:12", ["His bar mitzvah: he was called to the Torah and read the haftarah; there was no big celebration, because of the economic situation. At Passover each child got new clothes; his first suit was torn in a scuffle at the movement's clubhouse on the first day, and his mother beat him. He says he understands her today, and that he cannot speak of his mother without weeping.", "בר המצווה שלו: הוא עלה לתורה וקרא את ההפטרה; לא הייתה חגיגה גדולה, בגלל המצב הכלכלי. בפסח קיבל כל ילד בגדים חדשים; חליפתו הראשונה נקרעה ביום הראשון במהומה בקן התנועה, ואמו הכתה אותו. הוא אומר שהיום הוא מבין אותה, ושאינו יכול לדבר על אמו בלי לבכות."], ["New", "חדש"]],
  ["0:26:35", ["All the children belonged to Hanoar Hatzioni, he through his elder brothers; there were Maccabi gymnastics (1:03:51) and summer colonies. Everyone thought of aliyah, but there was no way to go; Bolek wanted to go on hachshara.", "כל הילדים היו בהנוער הציוני, הוא דרך אחיו הגדולים; היו התעמלות ב׳מכבי׳ (1:03:51) וקולוניות קיץ. כולם חשבו על עלייה, אך לא הייתה דרך; בולק רצה ללכת להכשרה."], ["Confirms Hanoar Hatzioni and Maccabi (memoir); the rest is new", "מאשר את הנוער הציוני ואת ׳מכבי׳ (זיכרונות); השאר חדש"]],
  ["0:36:00", ["September 1939: the Germans enter within a day or two. Jews may not use the pavement; they are taken for forced labour and their homes searched for gold and valuables. Tzvi, 16, has to serve the Germans, cleaning shoes and streets, a humiliation he says still stays with him.", "ספטמבר 1939: הגרמנים נכנסים תוך יום או יומיים. אסור ליהודים ללכת על המדרכה; הם נלקחים לעבודות כפייה ובבתיהם מחפשים זהב וחפצי ערך. צבי, בן 16, נאלץ לשרת את הגרמנים, לצחצח נעליים ולנקות רחובות, השפלה שלדבריו נשארה איתו."], ["Confirms forced labour from September 1939", "מאשר עבודת כפייה מספטמבר 1939"]],
  ["0:39:44", ["A few days into the war his two elder brothers, Yosef (about 22–23) and Bolek (about 19), leave with friends for Russia. Their parents would not leave the family's property, and Tzvi, 16, was still a child to them. (The ages are the interviewer's suggestions; he agrees: 'something like that'.)", "כמה ימים אחרי פרוץ המלחמה שני אחיו הגדולים, יוסף (בן 22–23 בערך) ובולק (בן 19 בערך), יוצאים עם חברים לרוסיה. הוריהם לא הסכימו לעזוב את רכוש המשפחה, וצבי, בן 16, היה בעיניהם עדיין ילד. (הגילים הם הצעות המראיינת; הוא מסכים: ׳משהו כזה׳.)"], ["Confirms the memoir (both brothers fled to Russia)", "מאשר את הזיכרונות (שני האחים ברחו לרוסיה)"]],
  ["0:45:00", ["All men aged 15–65 are ordered to a large market place. An SS officer speaks for half an hour, blaming the Jews for the war, then orders the crowd to scatter and fires at those who cannot run fast enough. Tzvi and his father are there and go home after a few hours.", "כל הגברים בני 15–65 מצווים להתייצב בכיכר שוק גדולה. קצין אס־אס נואם חצי שעה, מאשים את היהודים במלחמה, ואז מורה להתפזר וצולף במי שאינו מצליח לרוץ מהר. צבי ואביו שם וחוזרים הביתה אחרי כמה שעות."], ["Differs: the memoir says the football ground", "שונה: בזיכרונות מדובר במגרש הכדורגל"]],
  ["0:48:34", ["One to three weeks later an order comes: all Jews must leave. The family goes to Piotrków, where his father's family lived, and crosses a bridge the Poles had blown up. His mother's father, who was old, makes the crossing; he dies in Piotrków and is buried as a religious Jew (0:52:08, 1:10:02).", "שבוע עד שלושה שבועות אחר כך יוצא צו: כל היהודים עוזבים. המשפחה נוסעת לפיוטרקוב, שם גרה משפחת אביו, וחוצה גשר שהפולנים פוצצו. אבי אמו, שהיה זקן, מצליח לעבור; הוא נפטר בפיוטרקוב ונקבר כיהודי דתי (0:52:08, 1:10:02)."], ["Confirms Piotrków; the interval is shorter than Lipno's December expulsion", "מאשר את פיוטרקוב; הפער קצר מגירוש דצמבר בליפנו"]],
  ["0:52:52", ["A brother of his father is killed in the bombing of Piotrków. The family is given a room and lives with the widow; there is no work and little money. A ghetto already exists when they arrive, and they are refugees in it.", "אחד מאחי אביו נהרג בהפצצת פיוטרקוב. המשפחה מקבלת חדר וגרה אצל האלמנה; אין עבודה וכסף מועט. כשהם מגיעים כבר קיים גטו, והם פליטים בו."], ["New", "חדש"]],
  ["0:56:00", ["His eldest brother, who had gone to Russia, comes back to the parents, is taken for labour, tries to cross to Russia again, is stopped at the border, jailed for a time and returns to the ghetto.", "אחיו הבכור, שהלך לרוסיה, חוזר להוריו, נלקח לעבודה, מנסה לחצות שוב לרוסיה, נעצר בגבול, יושב זמן מה בכלא וחוזר לגטו."], ["Agrees with the memoir (Joseph returned to Poland)", "מתאים לזיכרונות (יוסף חזר לפולין)"]],
  ["0:59:00", ["The Germans demand workers for the Polish–Soviet border area, and refugees are sent first. Tzvi and his elder brother (Yosef; the transcript says 'the big brother') go to Cieszanów (CIESZANOW in the transcript; he places it 'around Lublin') to dig anti-tank ditches: unheated barracks, one meal a day, SS guards, 10–12 hours of work, beatings and killings, worst on Sundays. About a year, until early 1941.", "הגרמנים דורשים פועלים לאזור הגבול הפולני-סובייטי, ומי שנשלחים ראשונים הם הפליטים. צבי ואחיו הגדול (יוסף; בתמלול: ׳האח הגדול׳) נשלחים לצ׳שנוב (CIESZANOW בתמלול; הוא ממקם אותה ׳בסביבות לובלין׳) לחפור חפירות נגד טנקים: צריפים בלי חימום, ארוחה אחת ביום, שומרי אס־אס, 10–12 שעות עבודה, מכות והרג, הגרוע ביותר בימי ראשון. כשנה, עד תחילת 1941."], ["Confirms the border digging; the place is Cieszanów, and the 'big brother' is Yosef", "מאשר את החפירה בגבול; המקום הוא צ׳שנוב, ו׳האח הגדול׳ הוא יוסף"]],
  ["1:09:56", ["Back in Piotrków in 1941. At home are his parents, two sisters and a little brother; his grandfather has died.", "בחזרה בפיוטרקוב ב־1941. בבית ההורים, שתי אחיות ואח קטן; הסבא כבר נפטר."], ["Supports: his mother was in Piotrków (not 'Piotrewicze')", "תומך: אמו הייתה בפיוטרקוב (ולא ב־Piotrewicze)"]],
  ["1:11:41", ["He works in a plywood factory as helper to the expert who sharpens the saw blades; his brother works in a glass factory. His elder sister, two or three years older than he, does not work: she would not leave their parents. When the order comes to stay at the workplaces he does not go back to the ghetto.", "הוא עובד במפעל לדיקטים כעוזר למומחה שמשחיז את להבי המסור; אחיו עובד במפעל זכוכית. אחותו הגדולה, מבוגרת ממנו בשנתיים או שלוש, אינה עובדת: לא רצתה לעזוב את ההורים. כשמגיעה ההוראה להישאר במקומות העבודה הוא אינו חוזר לגטו."], ["Confirms the plywood factory", "מאשר את מפעל הדיקט"]],
  ["1:13:00", ["The ghetto is liquidated while the workers are kept at their workplaces for several days. When they are sent back they find ruins and bodies; he knew it was a liquidation. He gives no date.", "הגטו מחוסל בעוד העובדים נשארים במקומות עבודתם כמה ימים. כשהם נשלחים חזרה הם מוצאים חורבות וגופות; הוא ידע שזה חיסול גטו. הוא אינו נותן תאריך."], ["Fits the October 1942 deportation; the interviewer's 'July 1943' (1:31:00) fits the work block", "מתאים לגירוש באוקטובר 1942; ׳יולי 1943׳ של המראיינת (1:31:00) מתאים לגוש העבודה"]],
  ["1:21:34", ["After the liquidation the working Jews are moved to Ostrowiec, to the factory named after Hermann Göring (a large works that made wagons and, he assumes, weapons). He builds and repairs furnaces from fire-bricks, with his brother again; the guards are Ukrainians; the food is soup and bread.", "אחרי החיסול מועברים היהודים העובדים לאוסטרובייץ, למפעל על שם הרמן גרינג (מפעל גדול שייצר קרונות ולדעתו גם נשק). הוא בונה ומתקן תנורים מלבני שמוט, שוב עם אחיו; השומרים אוקראינים; האוכל הוא מרק ולחם."], ["Confirms Ostrowiec and the car factory there, not at Auschwitz", "מאשר את אוסטרובייץ ואת מפעל הקרונות שם, לא באושוויץ"]],
  ["1:30:57", ["He first says he reached Birkenau at the end of 1943, and then 'at Rosh Hashanah' (which falls in September); the interviewer places it in summer 1944 and he goes along. He arrives the day after the 'Gypsy camp' was burned (early August 1944, inference), waits for hours on the ramp, spends a day and a half in a barrack and gets soup with no spoon. There is no selection on the ramp; they are registered with numbers.", "תחילה הוא אומר שהגיע לבירקנאו בסוף 1943, ואחר כך ׳בראש השנה׳ (שחל בספטמבר); המראיינת מציבה זאת בקיץ 1944 והוא מסכים. הוא מגיע יום אחרי ששרפו את ׳מחנה הצוענים׳ (תחילת אוגוסט 1944, הסקה), ממתין שעות ברמפה, שוהה יום וחצי בצריף ומקבל מרק בלי כפית. אין סלקציה ברמפה; הם נרשמים במספרים."], ["Fits the 3 Aug 1944 liquidation of the Ostrowiec camp. The number B-4954 is not spoken. 'Rosh Hashanah' would be September, so his own date cues disagree", "מתאים לחיסול מחנה אוסטרובייץ ב־3 באוגוסט 1944. המספר B-4954 אינו נאמר. ׳ראש השנה׳ חל בספטמבר, ולכן רמזי התאריך שלו אינם מסתדרים זה עם זה"]],
  ["1:43:00", ["At Birkenau he works at Buna, in construction, with the locksmiths and with the electricians, and walks there every day. The block elder is a French Jew (block 31, as he says; he calls him the Stubenälteste, in charge of the barrack, not a kapo).", "בבירקנאו הוא עובד בבונה, בבנייה, אצל המסגרים ואצל החשמלאים, והולך לשם ברגל כל יום. ראש הבלוק הוא יהודי צרפתי (צריף מס׳ 31, כדבריו; הוא קורא לו ׳שטובנאלטסטה׳, אחראי על הצריף, ולא קאפו)."], ["Confirms Buna", "מאשר את בונה"]],
  ["1:45:00", ["One morning in November 1944 the block is shut and five SS men arrive. The prisoners strip and file past naked. The block elder, a French Jew named Marcel (1:58:21), pulls Tzvi out of the line and puts him on the side of those who pass. Tzvi, 'half a Muselmann', has asked himself for sixty years why.", "בוקר אחד בנובמבר 1944 הבלוק נסגר וחמישה אנשי אס־אס מגיעים. האסירים מתפשטים ועוברים ערומים בשורה. ראש הבלוק, יהודי צרפתי בשם מרסל (1:58:21), מושך את צבי מהשורה ומעביר אותו לצד של אלה שעוברים. צבי, ׳חצי מוזלמן׳, שואל את עצמו כבר שישים שנה למה."], ["Confirms the rescue by the block elder, Marcel (מרסל in the transcript); Tzvi describes no escape attempt of his own", "מאשר את ההצלה בידי ראש הבלוק, מרסל (כך בתמלול); צבי אינו מתאר ניסיון בריחה משלו"]],
  ["1:52:30", ["Earlier, when tradesmen were wanted, he and his brother both registered as locksmiths. Because of the age gap the brother was taken and Tzvi stayed; a few days later the brother was sent to an outside camp whose name Tzvi does not know, and Tzvi never saw him again.", "קודם לכן, כשחיפשו בעלי מקצוע, הוא ואחיו נרשמו שניהם כמסגרים. בגלל הפרש הגילים האח נלקח וצבי נשאר; כעבור כמה ימים נשלח האח למחנה חוץ שאת שמו צבי אינו יודע, וצבי לא ראה אותו עוד."], ["New. Tzvi does not know his fate; the page says Auschwitz, 1944", "חדש. צבי אינו יודע מה עלה בגורלו; בדף: אושוויץ, 1944"]],
  ["2:01:00", ["January 1945 (about the 15th, he thinks): a march in the snow to a brick factory at Gleiwitz, where thousands sleep in sheds. An elderly German soldier tells him to pull himself together, and two prisoners hold him up. Then a train, 120 or more to a wagon, going back and forth until it reaches Prague at dawn; Czech workers throw bread into the wagons, his loaf is snatched from him, and the prisoners lick snow.", "ינואר 1945 (בערך ב־15 בו, לדבריו): צעדה בשלג למפעל לבנים בגלייביץ, שם ישנים אלפים בצריפים. חייל גרמני מבוגר אומר לו להתאושש, ושני אסירים תומכים בו. אחר כך רכבת, 120 איש ויותר בקרון, שנעה הלוך ושוב עד שהגיעה לפראג עם שחר; פועלים צ׳כים זורקים לחם לקרונות, כיכרו נחטף ממנו, והאסירים מלקקים שלג."], ["Confirms the evacuation (the 26 Jan 1945 transport list)", "מאשר את הפינוי (רשימת המשלוח מ־26 בינואר 1945)"]],
  ["2:10:30", ["Buchenwald: tens of thousands of prisoners, disinfection baths, dysentery. He queues three times for soup, which he says saved him. It is a more 'political' camp (Léon Blum is there), with long roll calls in mud. After a week or two he is sent out on a transport.", "בוכנוולד: עשרות אלפי אסירים, מרחצאות חיטוי, דיזנטריה. הוא עומד שלוש פעמים בתור למרק, ולדבריו זה הציל אותו. מחנה ׳פוליטי׳ יותר (ליאון בלום שם), עם מפקדים ארוכים בבוץ. אחרי שבוע או שבועיים הוא נשלח בטרנספורט."], ["New: only one or two weeks; the memoir says mines outside the camp", "חדש: שבוע או שבועיים בלבד; בזיכרונות מכרות מחוץ למחנה"]],
  ["2:15:49", ["American planes attack the convoy, taking it for German troops; many are killed and Tzvi is hit by a bullet in the left hand (he says he has it to this day). He is taken to Dora-Nordhausen, the camp with the underground V-2 works, where a Polish orderly is kind to him until he undresses him and sees he is Jewish, and then slaps him: 'why did you lie? You are not Polish, you are Jewish.'", "מטוסים אמריקאיים תוקפים את השיירה, בסברה שהיא של חיילים גרמנים; רבים נהרגים וצבי נפגע מכדור ביד שמאל (לדבריו הוא איתו עד היום). הוא מובל לדורה-נורדהאוזן, המחנה עם מפעל ה־V-2 התת־קרקעי, שם אח פולני מתנהג אליו יפה עד שהוא מפשיט אותו ורואה שהוא יהודי, ואז סוטר לו: ׳למה שיקרת? אתה לא פולני, אתה יהודי׳."], ["Confirms the wound and Nordhausen; the memoir says the left elbow, the transcript the left hand", "מאשר את הפציעה ואת נורדהאוזן; בזיכרונות המרפק השמאלי, בתמלול היד השמאלית"]],
  ["2:19:00", ["He is liberated by the Americans on 28 April 1945 ('if I am not mistaken'), in the hospital. After about a week and a half the patients are ordered to the station, but the train is bombed overnight. The Americans set up a hospital elsewhere; when the area is handed to the Russians he leaves.", "הוא משוחרר בידי האמריקאים ב־28 באפריל 1945 (׳אם אינני טועה׳), בבית החולים. אחרי שבוע וחצי בערך מורים לחולים לרדת לתחנה, אך הרכבת מופצצת בלילה. האמריקאים מקימים בית חולים במקום אחר; כשהאזור מועבר לרוסים הוא עוזב."], ["Same date as his registration; US histories give 11 April for Dora and Nordhausen", "אותו תאריך כמו ברישום שלו; בהיסטוריה האמריקאית 11 באפריל לדורה ולנורדהאוזן"]],
  ["2:24:46", ["He did not know who had survived; he believes he is the only survivor of the whole family. He does not go back to Poland and avoids camps: free trains to a town where freed prisoners are given hotel rooms and three meals a day.", "הוא לא ידע מי נשאר בחיים; הוא מאמין שהוא הניצול היחיד של כל המשפחה. הוא אינו חוזר לפולין ונמנע ממחנות: ברכבות בחינם עד עיירה שבה ניתנים לאסירים משוחררים חדרי מלון ושלוש ארוחות ביום."], ["Confirms that none of the family survived; the town is not named; he says he was not in a camp", "מאשר שאיש מהמשפחה לא שרד; העיירה אינה נקראת בשם; הוא אומר שלא היה במחנה"]],
  ["2:27:00", ["Aged about 21 he felt ignorant and wanted to study. But he met his wife, and then a daughter was born. She was from Sosnowiec (2:29:44). He trades a little: cigarettes, coffee, chocolate.", "בגיל 21 בערך הרגיש בור ורצה ללמוד. אבל הכיר את אשתו, ואחר כך נולדה בת. היא הייתה מסוסנוביץ (2:29:44). הוא סוחר קצת: סיגריות, קפה, שוקולד."], ["Confirms that Rachel is from Sosnowiec; she is not named", "מאשר שרחל מסוסנוביץ; שמה אינו נאמר"]],
  ["2:30:07", ["The elder daughter, Bela, is born in Germany, and the younger, Avivit, in Israel (2:35:20). The family waits until the state exists, then comes in 1949: a month's wait at Haifa, the Beit Lid transit camp, Pardesiya, then, after his first German compensation payment, a housing estate in Dora, Netanya.", "הבת הבכורה, בלה, נולדה בגרמניה, והצעירה, אביבית, בישראל (2:35:20). המשפחה ממתינה עד קום המדינה, ואז עולה ב־1949: המתנה של חודש בחיפה, מחנה המעבר בית ליד, פרדסיה, ואחר כך, אחרי הפיצויים הראשונים מגרמניה, שיכון בדורה שבנתניה."], ["Confirms 1949, Bela and Avivit; Beit Lid replaces the captions' 'Petah Tikva'; the arrival date is not given", "מאשר 1949, את בלה ואת אביבית; ׳בית ליד׳ מחליף את ׳פתח תקווה׳ של הכתוביות; תאריך ההגעה אינו נאמר"]],
  ["2:33:00", ["The Joint gives him the right to run a small grocery, first in Pardesiya and then in Netanya; he closes it, takes a bookkeeping course and joins Bank Hapoalim (2:35:29). He starts as a clerk and ends as head of the foreign-currency department (2:37:00).", "הג׳וינט נותן לו זכות לנהל מכולת קטנה, תחילה בפרדסיה ואחר כך בנתניה; הוא סוגר אותה, לומד הנהלת חשבונות ומתקבל לבנק הפועלים (2:35:29). הוא מתחיל כפקיד ומסיים כמנהל מחלקת מט״ח (2:37:00)."], ["New", "חדש"]],
  ["2:37:23", ["In 2006: two daughters, six grandchildren and three great-grandchildren. His health is poor lately. Last sentence: 'I am happy with my lot; I have a united and beautiful family, thank God.'", "ב־2006: שתי בנות, שישה נכדים ושלושה נינים. בריאותו בימים האחרונים לא טובה. משפט אחרון: ׳אני שמח בחלקי; יש לי משפחה מלוכדת ויפה, ברוך השם׳."], ["New (the page said six grandchildren by 1988)", "חדש (בדף: שישה נכדים עד 1988)"]],
];

const TZVI_DIFFS: [B, B][] = [
  [["Birth date", "תאריך לידה"], ["The page gives 23 September 1923, confirmed by the family (Gidon, Dec 2026). Tzvi says the same in the Yad Vashem transcript of his 2006 interview: 'I was born on 23.9.1923'. The 26 Jan 1945 transport list (USHMM and JewishGen) agrees with the family's date, as do his Buchenwald camp cards, a printed list of Auschwitz prisoners and two postwar survivor lists (Pinkas HaNitzolim I, Sharit haPlatah); these lists may not be independent of each other. The Yad Vashem catalogue and his survivor registration give 23 October 1923. Either date makes him 15 when the war began.", "הדף נותן 23 בספטמבר 1923, מאומת לפי המשפחה (גדעון, דצמבר 2026). צבי אומר אותו דבר בתמלול יד ושם של ראיון 2006: ׳נולדתי ב־23.9.1923׳. רשימת המשלוח מ־26 בינואר 1945 (USHMM ו־JewishGen) תואמת את תאריך המשפחה, וכך גם כרטיסי המחנה שלו בבוכנוולד, רשימה מודפסת של אסירי אושוויץ ושתי רשימות ניצולים מאחרי המלחמה (פנקס הניצולים א', שארית הפליטה); ייתכן שהרשימות אינן בלתי תלויות זו בזו. קטלוג יד ושם ורישום הניצולים נותנים 23 באוקטובר 1923. לפי שני התאריכים היה בן 15 כשפרצה המלחמה."]],
  [["The car factory", "מפעל הקרונות"], ["The memoir puts the car factory at Auschwitz. In the full video (1:21:34) Tzvi himself places the Hermann Göring factory at Ostrowiec and says his own work there was building and repairing furnaces. The video backs Ostrowiec.", "בזיכרונות מפעל הקרונות נמצא באושוויץ. בסרטון המלא (1:21:34) צבי עצמו ממקם את מפעל הרמן גרינג באוסטרובייץ ואומר שעבודתו שם הייתה בנייה ותיקון של תנורים. הסרטון תומך באוסטרובייץ."]],
  [["When Piotrków was liquidated", "מתי חוסל גטו פיוטרקוב"], ["The memoir says mid-1942; Yad Vashem's history dates the main deportation to 14–21 October 1942. In the video Tzvi gives no date: the workers are held at their workplaces for several days and come back to a ruined ghetto (1:13:00). The interviewer's 'July 1943' (1:31:00) fits the work block.", "בזיכרונות: אמצע 1942; לפי יד ושם הגירוש הגדול היה ב־14–21 באוקטובר 1942. בסרטון צבי אינו נותן תאריך: העובדים מוחזקים במקומות עבודתם כמה ימים וחוזרים לגטו הרוס (1:13:00). ׳יולי 1943׳ של המראיינת (1:31:00) מתאים לגוש העבודה."]],
  [["Bolek", "בולק"], ["His page says Auschwitz, 1942. The memoir says he fled to Russia and was killed helping a friend onto a train. In the video (0:41:45) Bolek leaves for Russia with friends; Tzvi says nothing about what happened to him afterwards.", "בדף העד: אושוויץ, 1942. בזיכרונות: ברח לרוסיה ונהרג כשעזר לחבר לעלות על רכבת. בסרטון (0:41:45) בולק יוצא לרוסיה עם חברים; צבי אינו מספר מה עלה בגורלו אחר כך."]],
  [["Yosef", "יוסף"], ["The page Tzvi filed in the 1950s gives born 1928 (the year is written over), which makes him younger. The page Tzvi filed in 1999 gives age 25 at his death at Auschwitz and calls him an accountant, which makes him older, as in the memoir, where Joseph is an elder brother who fled to Russia, came back to Poland and was murdered. In the video he is the eldest brother, about 22–23 when the war began (0:40:00), and stays with Tzvi until autumn 1944: this backs the 1999 page and the memoir, not 'born 1928'. Tzvi himself names Yosef as the eldest (0:02:55); in the camps he says only 'my big brother'.", "בדף שמילא צבי בשנות ה־50: יליד 1928 (השנה כתובה מעל מחיקה), כלומר צעיר מצבי. בדף שמילא צבי ב־1999: בן 25 במותו באושוויץ, רואה חשבון, כלומר מבוגר ממנו, כמו בזיכרונות, שבהם יוסף הוא אח גדול שברח לרוסיה, חזר לפולין ונרצח. בסרטון הוא האח הבכור, בן 22–23 בערך כשפרצה המלחמה (0:40:00), והוא נשאר עם צבי עד סתיו 1944: זה תומך בדף מ־1999 ובזיכרונות, לא ב׳יליד 1928׳. צבי עצמו מזכיר את יוסף כבכור (0:02:55); במחנות הוא אומר רק ׳אחי הגדול׳."]],
  [["His father", "אביו"], ["Recorded as a jewel trader, a goldsmith, and in the memoir a watchmaker; and as born in Piotrków or in Piotrków Kujawski. A JRI-Poland index entry for an Aron Eliiasz Goldblum born in Piotrków Trybunalski in 1893 probably refers to him. In the video Tzvi says goldsmith and watch repairer, with the shop at the front of the home (0:11:07).", "מתועד כסוחר תכשיטים, כצורף, ובזיכרונות כשען; וכיליד פיוטרקוב או פיוטרקוב קויאבסקי. רישום באינדקס JRI-Poland של Aron Eliiasz Goldblum, יליד פיוטרקוב טריבונלסקי 1893, מתייחס כנראה אליו. בסרטון צבי אומר צורף ומתקן שעונים, עם החנות בחזית הבית (0:11:07)."]],
  [["His mother", "אמו"], ["Her page lists her wartime place as Piotrewicze, Nowogrodek, which does not fit the family's path through Piotrków. In the video Tzvi says his parents, two sisters and a little brother were at home in the Piotrków ghetto in 1941 (1:09:56), so 'Piotrewicze' looks like a slip (inference).", "בדף העד שלה מקומה במלחמה רשום כ־Piotrewicze, נובוגרודק, וזה אינו מתאים לדרכה של המשפחה דרך פיוטרקוב. בסרטון צבי אומר שהוריו, שתי אחיותיו ואחיו הקטן היו בבית בגטו פיוטרקוב ב־1941 (1:09:56), ולכן ׳Piotrewicze׳ נראה כטעות (הסקה)."]],
  [["Chrzanów", "חז'נוב"], ["His registration lists the Chrzanów ghetto, which neither the catalogue summary, the full video nor the memoir mentions.", "ברישום שלו מופיע גטו חז'נוב, שאינו מוזכר בתקציר הקטלוג, בסרטון המלא או בזיכרונות."]],
  [["His mother's name", "שם אמו"], ["The family confirms Bela Malka, as his pages say; 'Hana' on the 1949 immigrant list is a list error. In the Yad Vashem transcript Tzvi himself says 'Beyla Feiga, née Hershorn' (0:02:44), so the captions heard it right; Feiga also appears on another page. Whether she had two names, or he gave one from habit, is not known; the family may know.", "המשפחה מאשרת בלה מלכה, כמו בדפי העד שלו; ׳חנה׳ ברשימת העולים מ־1949 היא טעות ברשימה. בתמלול יד ושם צבי עצמו אומר ׳ביילה פייגה לבית הרשהורן׳ (0:02:44), כך שהכתוביות שמעו נכון; ׳פייגה׳ מופיע גם בדף אחר. אם היו לה שני שמות, או שהוא נקב בשם אחד מתוך הרגל, אינו ידוע; ייתכן שהמשפחה יודעת."]],
  [["Shoshana", "שושנה"], ["Her page gives born 1923, Auschwitz 1942. In the Yad Vashem transcript Tzvi names six children (Yosef, Bolek, Rachel, himself, Beniamin and Nakhche) in a household of nine: parents, his mother's father and the six children. He names no Shoshana and no twin (0:02:55). The transcript confirms what the captions suggested; who Shoshana was remains open.", "בדף שלה: ילידת 1923, אושוויץ 1942. בתמלול יד ושם צבי מונה שישה ילדים (יוסף, בולק, רחל, הוא עצמו, בנימין ונחצ׳ה) בבית של תשע נפשות: הורים, אבי אמו ושישת הילדים. הוא אינו מזכיר שושנה או תאומה (0:02:55). התמלול מאשר את מה שרמזו הכתוביות; מי הייתה שושנה נשאר פתוח."]],
  [["The November 1944 rescue", "ההצלה בנובמבר 1944"], ["The catalogue summary speaks of a failed escape attempt with a brother; the memoir says an SS man called another prisoner with an identical number. In the video (1:45:00 to 1:49:16) the French block elder, Marcel, pulls him out of a line of naked prisoners at a selection; his brother had already been taken away. Tzvi describes no escape attempt of his own; the failed attempt in the transcript is his eldest brother's, who tried again to cross into Russia, was stopped at the border and jailed before returning to the Piotrków ghetto (0:56:00). The summary may have merged the two stories (inference).", "תקציר הקטלוג מדבר על ניסיון בריחה כושל עם אח; בזיכרונות איש אס־אס קורא לאסיר אחר בעל מספר זהה. בסרטון (1:45:00 עד 1:49:16) ראש הבלוק הצרפתי, מרסל, מושך אותו משורת אסירים ערומים בסלקציה; אחיו כבר נלקח. צבי אינו מתאר ניסיון בריחה משלו; הניסיון הכושל בתמלול הוא של אחיו הבכור, שניסה שוב לחצות לרוסיה, נעצר בגבול ונכלא לפני שחזר לגטו פיוטרקוב (0:56:00). ייתכן שהתקציר מיזג את שני הסיפורים (הסקה)."]],
  [["Where the Jews left Lipno", "מתי עזבו יהודי ליפנו"], ["Lipno's history dates the expulsion to 1–21 December 1939. Tzvi puts the order one to three weeks after the September assembly (0:48:34), and the interviewer suggests an arrival in Piotrków in October. His sense of time may be compressed, or the family left early.", "תולדות ליפנו מתארכות את הגירוש ל־1–21 בדצמבר 1939. צבי מציב את הצו שבוע עד שלושה שבועות אחרי ההתכנסות בספטמבר (0:48:34), והמראיינת מציעה הגעה לפיוטרקוב באוקטובר. ייתכן שתחושת הזמן שלו מכווצת, או שהמשפחה עזבה מוקדם."]],
  [["The assembly in Lipno", "ההתכנסות בליפנו"], ["The memoir says the Jewish men were gathered at the football ground and shot at. In the video (0:45:00) all men aged 15–65 gather in a large market place, where an SS officer speaks and then fires at those who cannot run. Probably the same event, told with different details (inference).", "בזיכרונות הגברים היהודים רוכזו במגרש הכדורגל ונורו. בסרטון (0:45:00) כל הגברים בני 15–65 מתכנסים בכיכר שוק גדולה, שם קצין אס־אס נואם ואחר כך יורה במי שאינו מצליח לרוץ. כנראה אותו אירוע, בפרטים שונים (הסקה)."]],
  [["Date of liberation", "תאריך השחרור"], ["His registration and the video (2:19:00) give 28 April 1945. US sources date the liberation of Dora and Nordhausen to 11 April 1945. His hospital may have been elsewhere, or the date is a later one; open.", "ברישום שלו ובסרטון (2:19:00): 28 באפריל 1945. מקורות אמריקאיים מתארכים את שחרור דורה ונורדהאוזן ל־11 באפריל 1945. ייתכן שבית החולים שלו היה במקום אחר, או שהתאריך מאוחר יותר; פתוח."]],
  [["Where he met Rachel", "היכן פגש את רחל"], ["The family remembers a DP camp. In the video (2:24:46) he says he avoided camps and lived in a hotel for freed prisoners in a town he does not name, and met his wife there; she was from Sosnowiec.", "במשפחה זוכרים מחנה עקורים. בסרטון (2:24:46) הוא אומר שנמנע ממחנות וגר במלון לאסירים משוחררים בעיירה שאת שמה אינו נוקב, והכיר שם את אשתו; היא הייתה מסוסנוביץ."]],
];

const QUOTES: B[] = [
  ["Our family was a Zionist family.", "משפחתנו הייתה משפחה ציונית."],
  ["My parents, my sisters and younger brother have all perished in the liquidation of the ghetto.", "הורי אחיותי ואחי הצעיר נהרגו ב“חיסול הגיטו”."],
  ["I, for one, thank god, am alive and breathing.", "אני, תודה לאל, חי. נושם."],
  ["Throughout the years, and until putting these words into writing, I repressed my memories and allowed them to haunt me. This is the first time I have put it all in writing.", "עד לרגע כתיבת מלים אלו, וכל אותן השנים, היה הכל אצור ומודחק בתוכי. ורק עתה העליתי את כל זה על הכתב."],
];

type Fate = "survived" | "murdered" | "died" | "unknown" | "family";
type Branch = "goldblum" | "hershkorn" | "guterman" | "studinski" | "gerber" | "next";
type Person = { id: string; n: B; role: B; line: B; branch: Branch; fate: Fate; ft: B; ev: Ev; facts: B[]; recs: Lk[]; tab?: Tab; heb?: boolean; unnamed?: boolean };
const FATE_COL: Record<Fate, string> = { survived: C.survived, murdered: C.murdered, died: C.died, unknown: C.unknown, family: C.next };
const FATE_L: Record<Fate, B> = { survived: ["Survived", "שרדו"], murdered: ["Murdered", "נרצחו"], died: ["Died", "נפטרו"], unknown: ["Fate not recorded", "גורל לא מתועד"], family: ["Next generation", "הדור הבא"] };
const FATE_ONE: Record<Fate, B> = { survived: ["Survived", "שרד/ה"], murdered: ["Murdered", "נרצח/ה"], died: ["Died", "נפטר/ה"], unknown: ["Fate not recorded", "גורל לא מתועד"], family: ["Next generation", "הדור הבא"] };
const BR_COL: Record<Branch, string> = { goldblum: C.goldblum, hershkorn: C.hershkorn, guterman: C.guterman, studinski: C.studinski, gerber: C.gerber, next: C.next };
const BR_L: Record<Branch, B> = { goldblum: ["Goldblum (Tzvi's family)", "גולדבלום (משפחת צבי)"], hershkorn: ["Hershkorn (Tzvi's mother's family)", "הרשקורן (משפחת אמו של צבי)"], guterman: ["Guterman (Rachel's family)", "גוטרמן (משפחת רחל)"], studinski: ["Studinski (Gidon's father's family)", "סטודינסקי (משפחת אביו של גדעון)"], gerber: ["Gerber (Rimona's family)", "גרבר (משפחתה של רימונה)"], next: ["Next generation", "הדור הבא"] };
const FILED: B = ["The page was filed by Rakhel Goldblum; no relationship is shown.", "את הדף מילאה רחל גולדבלום; הקרבה לא צוינה."];

const PEOPLE: Person[] = [
  { id: "hershkorn", n: ["Avraham Yitzkhak & Nikha Nakhche Hershkorn", "אברהם יצחק וניחה נחצ'ה הרשקורן"], role: ["Bela's parents, Tzvi's grandparents", "הוריה של בלה, סבו וסבתו של צבי"], line: ["Parents of Tzvi's mother", "הורי אמו של צבי"], branch: "hershkorn", fate: "unknown", ft: ["Fate not recorded", "הגורל לא מתועד"], ev: "confirmed",
    facts: [["Named as Bela Malka Goldblum's parents on her Page of Testimony, which Tzvi filed.", "מופיעים כהוריה של בלה מלכה גולדבלום בדף העד שמילא צבי."], ["A second page Tzvi filed for Bella Goldblum (348722) names the same parents: Avraham Yitzkhak and Nikha.", "דף שני שמילא צבי לבלה גולדבלום (348722) מציין את אותם הורים: אברהם יצחק וניחה."], ["Tzvi's little sister Nikha may have been named after this grandmother, Nikha Nakhche (inference).", "ייתכן שאחותו הקטנה של צבי, ניחה, נקראה על שם סבתה ניחה נחצ'ה (הסקה)."], ["In the 2006 testimony Tzvi says his mother's father lived with the family in Lipno, crossed the blown-up bridge with them, and died in Piotrków, buried as a religious Jew. He says he never knew either grandmother.", "בעדות מ־2006 צבי אומר שאבי אמו גר עם המשפחה בליפנו, חצה איתם את הגשר המפוצץ, ונפטר בפיוטרקוב ונקבר כיהודי דתי. הוא אומר שלא הכיר אף אחת משתי הסבתות."], ["The Lipno memorial book's necrology lists 'HERSHKOREN, Yizchak, Lipno'. He may be a relative: Bela's father was Avraham Yitzkhak, but a shared name is a hint, not proof. Possible, unverified.", "רשימת הנספים בספר היזכור של ליפנו מונה את 'HERSHKOREN, Yizchak, Lipno'. ייתכן שהוא קרוב משפחה: אביה של בלה היה אברהם יצחק, אבל שם משותף הוא רמז ולא הוכחה. אפשרי, לא מאומת."]], recs: [BELA, BELLA2, NECRO, YT] },
  { id: "gutgp", n: ["Yosef 'Khersh' & Sara Guterman", "יוסף (Khersh) ושרה גוטרמן"], role: ["Kalman's parents, Rachel's grandparents", "הוריו של קלמן, סבה וסבתה של רחל"], line: ["Sosnowiec family", "משפחה מסוסנוביץ"], branch: "guterman", fate: "unknown", ft: ["Fate not recorded", "הגורל לא מתועד"], ev: "confirmed",
    facts: [["Named as Kalman Guterman's parents on the Page of Testimony that Rachel filed for her father.", "מופיעים כהוריו של קלמן גוטרמן בדף העד שמילאה רחל לאביה."]], recs: [KALMAN] },
  { id: "aharon", n: ["Aharon Eliahu Goldblum", "אהרן אליהו גולדבלום"], role: ["Tzvi's father", "אביו של צבי"], line: ["Age 50 · Treblinka 1942", "בן 50 · טרבלינקה 1942"], branch: "goldblum", fate: "murdered", ft: ["Murdered at Treblinka, 1942", "נרצח בטרבלינקה, 1942"], ev: "confirmed",
    facts: [
      ["Born in Piotrków; lived in Lipno; a jewel trader. Wife Bela Malka. The page was filed by his son. On the 1999 page Tzvi wrote his mother's maiden name as 'Hirsh Koren' (הירש קורן), a spelling of Hershkorn, and gave six children, probably counting the six who perished (inference).", "יליד פיוטרקוב; גר בליפנו; סוחר תכשיטים. אשתו בלה מלכה. את הדף מילא בנו. בדף מ־1999 כתב צבי את שם נעוריה של אמו 'הירש קורן', כתיב של הרשקורן, וציין שישה ילדים, כנראה ששת הילדים שנספו (הסקה)."],
      ["A second page (929374) describes an Aron or Aharon Goldblum born in Piotrków Kujawski, a goldsmith, wife Bela, who died in 1942 at Piotrków Kujawski, also filed by his son Tzvi. Probably the same man; the places differ.", "דף שני (929374) מתאר את אהרן גולדבלום, יליד פיוטרקוב קויאבסקי, צורף, אשתו בלה, שמת ב־1942 בפיוטרקוב קויאבסקי; גם אותו מילא בנו צבי. כנראה אותו אדם; המקומות שונים."],
      ["Tzvi's memoir calls his father a watchmaker. A prewar Lipno directory lists a watchmaker 'Goldblum E.' on Płocka Street; 'E.' could be Eliahu, but that is a guess.", "בזיכרונותיו צבי מתאר את אביו כשען. במדריך העסקים של ליפנו מלפני המלחמה רשום שען 'Goldblum E.' ברחוב פלוצקה; ייתכן ש־E. הוא אליהו, אבל זו השערה."],
      ["Probable birth record: a JRI-Poland index lists the birth of an Aron Eliiasz Goldblum in Piotrków Trybunalski in 1893 (akta 106); the index does not show parents. The name and town fit, and age 50 in 1942 points to about 1892, so this is the first estimate of his birth year. Ordering the scan of akta 106 should name his parents.", "רישום לידה סביר: באינדקס JRI-Poland רשומה לידת Aron Eliiasz Goldblum בפיוטרקוב טריבונלסקי ב־1893 (אקט 106); האינדקס אינו מציג הורים. השם והעיר מתאימים, וגיל 50 ב־1942 מצביע על שנת לידה בסביבות 1892, ולכן זו ההערכה הראשונה לשנת לידתו. הזמנת סריקה של אקט 106 אמורה לגלות את שמות הוריו."],
    ], recs: [AHARON, ARON2, JRI_ARON, MEM_EN, BUSINESS] },
  { id: "bela", n: ["Bela Malka Goldblum, née Hershkorn", "בלה מלכה גולדבלום לבית הרשקורן"], role: ["Tzvi's mother", "אמו של צבי"], line: ["b. 1890 Lipno · murdered 1942", "ילידת 1890 בליפנו · נרצחה 1942"], branch: "goldblum", fate: "murdered", ft: ["Murdered in 1942: Treblinka on one page, Auschwitz on the other", "נרצחה ב־1942: טרבלינקה בדף אחד, אושוויץ בדף השני"], ev: "confirmed",
    facts: [
      ["Born in Lipno; a housewife. Parents Avraham Yitzkhak and Nikha Nakhche. The page was filed by her son. Age 42 in 1942 on page 987797.", "ילידת ליפנו; עקרת בית. הוריה אברהם יצחק וניחה נחצ'ה. את הדף מילא בנה. בת 42 ב־1942 לפי דף 987797."],
      ["A second Page of Testimony, Yad Vashem 348722, was filed by Tzvi for Bella Goldblum: born 1890 in Lipno (written Lipna), father Avraham Yitzkhak, mother Nikha, lived in Lipno, died Auschwitz 1942. Same parents, same submitter and same town as Bela Malka, so this is treated as the same woman. Yad Vashem keeps the two pages as separate entries.", "דף עד שני, יד ושם 348722, מולא בידי צבי לבלה גולדבלום: ילידת 1890 בליפנו (נכתב Lipna), האב אברהם יצחק, האם ניחה, גרה בליפנו, מתה באושוויץ 1942. אותם הורים, אותו ממלא ואותה עיר כמו בלה מלכה, ולכן זו אותה אישה. יד ושם משאיר את שני הדפים כרשומות נפרדות."],
      ["The birth year 1890 on 348722 does not match age 42 in 1942 on 987797, which would point to about 1900. The difference is noted, not resolved.", "שנת הלידה 1890 בדף 348722 אינה תואמת את הגיל 42 ב־1942 בדף 987797, שמצביע על שנת לידה בסביבות 1900. ההבדל מצוין, לא מוכרע."],
      ["The two pages differ on the place of death: 987797 gives Treblinka 1942; 348722 gives Auschwitz 1942. Both years agree. The difference is noted, not resolved.", "שני הדפים חלוקים על מקום המוות: 987797 נותן טרבלינקה 1942; 348722 נותן אושוויץ 1942. השנה זהה בשניהם. ההבדל מצוין, לא מוכרע."],
      ["Her wartime place on 987797 is listed as Piotrewicze, Nowogrodek, which does not match the family's path through Piotrków.", "מקומה במלחמה בדף 987797 רשום כ־Piotrewicze, נובוגרודק, וזה אינו תואם את דרכה של המשפחה דרך פיוטרקוב."],
      ["Other records write her name as Bela, Feiga, or 'Kela' Malka. These are likely one woman's names and spelling variants.", "ברישומים אחרים שמה נכתב בלה, פייגה או 'קלה' מלכה. כנראה שמותיה של אישה אחת וגרסאות כתיב."],
    ], recs: [BELA, BELLA2, REG] },
  { id: "kalman", n: ["Kalman Guterman", "קלמן גוטרמן"], role: ["Rachel's father", "אביה של רחל"], line: ["b. 1887 · Auschwitz 1941", "יליד 1887 · אושוויץ 1941"], branch: "guterman", fate: "murdered", ft: ["Murdered at Auschwitz, 1941 (per the page)", "נרצח באושוויץ, 1941 (לפי הדף)"], ev: "confirmed",
    facts: [
      ["Born 1887 in Sosnowiec; married; a shoe merchant. Parents Yosef 'Khersh' and Sara.", "יליד 1887 בסוסנוביץ; נשוי; סוחר נעליים. הוריו יוסף (Khersh) ושרה."],
      ["The page was filed by Rakhel Goldblum, who is listed as his daughter. This is the record that confirms Rachel's maiden name.", "את הדף מילאה רחל גולדבלום, הרשומה כבתו. זה הרישום שמאשר את שם הנעורים של רחל."],
      ["The large deportations from Sosnowiec began in May 1942, though some men were sent to Auschwitz for labour in 1941. The year on the page may be approximate.", "הגירושים הגדולים מסוסנוביץ החלו במאי 1942, אבל גברים אחדים נשלחו לעבודה באושוויץ כבר ב־1941. ייתכן שהשנה בדף משוערת."],
    ], recs: [KALMAN, SOS_VS] },
  { id: "malka", n: ["Malka (Malca) Guterman", "מלכה (Malca) גוטרמן"], role: ["Rachel's mother", "אמה של רחל"], line: ["b. 1890 · Auschwitz 1944", "ילידת 1890 · אושוויץ 1944"], branch: "guterman", fate: "murdered", ft: ["Died at Auschwitz, 1944", "מתה באושוויץ, 1944"], ev: "confirmed",
    facts: [
      ["Rachel's mother and Kalman Guterman's wife. Her maiden name is not on the page and has not been found.", "אמה של רחל ואשתו של קלמן גוטרמן. שם הנעורים שלה אינו מופיע בדף ולא נמצא."],
      ["Born 1890 in Chrzanów on the Page of Testimony; the February 1943 Środula list gives 17 March 1895, Będzin. Lived in Sosnowiec. Her mother is listed as Sarka, a different woman from Kalman's mother Sara. Her father is not named.", "ילידת 1890 בחז'נוב לפי דף העד; רשימת שרדולה מפברואר 1943 נותנת 17 במרץ 1895, בנדין. גרה בסוסנוביץ. אמה רשומה כסרקה (Sarka), אישה אחרת משרה, אמו של קלמן. אביה אינו נקוב."],
      ["The page was filed by Rakhel Goldblum. The handwritten relationship line (קרבת משפחה) is read as אמא, mother. On Kalman's page, filed by Rachel the same day, the same line reads בת, daughter.", "את הדף מילאה רחל גולדבלום. שורת הקרבה בכתב יד נקראת אמא. בדף של קלמן, שמילאה רחל באותו יום, אותה שורה נקראת בת."],
      ["The October 1940 Judenrat household note on support request T64864 names Kalma Guterman's household as including 'dessen Ehefrau Malka Guterman' (his wife Malka Guterman) and three minor children.", "הערת משק הבית ליודנראט מאוקטובר 1940 בבקשת התמיכה T64864 מציינת שבמשק ביתו של קלמה גוטרמן נמצאים 'dessen Ehefrau Malka Guterman' (אשתו מלכה גוטרמן) ושלושה ילדים קטינים."],
      ["Chrzanów also appears in Tzvi's survivor registration. Whether the two are connected is not known.", "חז'נוב מופיע גם ברישום הניצולים של צבי. לא ידוע אם יש קשר."],
    ], recs: [MALKA, ZAG_REQ, ZAG_LIST] },
  { id: "bolek", n: ["Dov David (Bolek)", "דב דוד (בולק)"], role: ["Tzvi's older brother", "אחיו הגדול של צבי"], line: ["b. 1921 · Auschwitz 1942", "יליד 1921 · אושוויץ 1942"], branch: "goldblum", fate: "murdered", ft: ["Murdered at Auschwitz, 1942 (per the page)", "נרצח באושוויץ, 1942 (לפי הדף)"], ev: "confirmed",
    facts: [["Born 1921 in Lipno; a pupil. The page was filed by his brother Tzvi.", "יליד 1921 בליפנו; תלמיד. את הדף מילא אחיו צבי."], ["The memoir calls him Bulek and says he fled to Russia and was killed trying to help a friend climb onto a train. The page and the memoir differ.", "בזיכרונות הוא נקרא בולק, ונאמר שברח לרוסיה ונהרג כשניסה לעזור לחבר לעלות על רכבת. הדף והזיכרונות חלוקים."]], recs: [BOLEK, MEM_EN] },
  { id: "rakhel", n: ["Rakhel", "רחל"], role: ["Tzvi's sister", "אחותו של צבי"], line: ["Age 19 · Treblinka 1942", "בת 19 · טרבלינקה 1942"], branch: "goldblum", fate: "murdered", ft: ["Murdered at Treblinka, 1942", "נרצחה בטרבלינקה, 1942"], ev: "confirmed",
    facts: [["Age 19, single, a pupil, born in Lipno; in Piotrków.", "בת 19, רווקה, תלמידה, ילידת ליפנו; בפיוטרקוב."], ["The 1999 page Tzvi filed adds that she belonged to HaNoar HaTzioni, the Zionist Youth movement.", "בדף שמילא צבי ב־1999 נוסף שהייתה חברה בתנועת הנוער הציוני."], ["The memoir says Rachel refused to leave their parents or join the work force, and was murdered when the ghetto was liquidated.", "לפי הזיכרונות, רחל סירבה לעזוב את ההורים ולצאת לעבודת הכפייה, ונרצחה בחיסול הגטו."], ["She is a different person from Tzvi's wife, who was also named Rachel.", "היא אינה אשתו של צבי, שגם שמה היה רחל."]], recs: [RAKHEL, MEM_EN] },
  { id: "tzvi", n: ["Tzvi Hirsh (Henek) Goldblum", "צבי הירש (הנק) גולדבלום"], role: ["Gidon's maternal grandfather", "סבו של גדעון מצד אמו"], line: ["b. 23 Sep 1923 · survived", "נולד 23.9.1923 · שרד"], branch: "goldblum", fate: "survived", ft: ["Survived; liberated at Dora-Nordhausen on 28 Apr 1945", "שרד; שוחרר בדורה-נורדהאוזן ב־28 באפריל 1945"], ev: "confirmed", tab: "tzvi", heb: true,
    facts: [
      ["Born in Lipno. His wartime path ran through the Piotrków ghetto, Ostrowiec, Auschwitz-Birkenau (Buna), Buchenwald and Nordhausen.", "נולד בליפנו. דרכו במלחמה עברה בגטו פיוטרקוב, אוסטרובייץ, אושוויץ-בירקנאו (בונה), בוכנוולד ונורדהאוזן."],
      ["Civil marriage to Rachel on 26 March 1949 in Goslar, per written replies of 11 December 2026 from the Stadtarchiv Goslar and the Standesamt Goslar. The certificate itself has not been seen. Whether there was an earlier Jewish wedding, and its date, is not known.", "נישואים אזרחיים לרחל ב־26 במרץ 1949 בגוסלר, לפי תשובות בכתב מ־11 בדצמבר 2026 מארכיון העיר גוסלר וממשרד הרישום בגוסלר. התעודה עצמה לא נראתה. לא ידוע אם הייתה חופה יהודית מוקדמת יותר, ומה היה תאריכה."],
      ["Came to Israel on 19 Aug 1949 on the ship Anna Marie, with his wife Rachel and their daughter Bela (Israel immigrant lists, via MyHeritage).", "עלה לישראל ב־19 באוגוסט 1949 באונייה אנה מרי, עם אשתו רחל ובתם בלה (רשימות העולים לישראל, דרך MyHeritage)."],
      ["Probably died on 12 or 13 January 2007 and was buried in Netanya, Shikun Vatikim cemetery (BillionGraves, seen through MyHeritage).", "כנראה נפטר ב־12 או 13 בינואר 2007 ונקבר בנתניה, בית העלמין שיכון ותיקים (BillionGraves, דרך MyHeritage)."],
      ["Probably prisoner B-4954 at Auschwitz and 121133 at Buchenwald, where his cards give his trade as 'Schlosser' (locksmith or fitter) and carry his signature.", "כנראה אסיר B-4954 באושוויץ ו־121133 בבוכנוולד, שם כרטיסיו מציינים את מקצועו 'Schlosser' (מסגר) ונושאים את חתימתו."],
      ["Filed Pages of Testimony for his parents and all six siblings, in the 1950s and again in Netanya in 1999. Wrote a memoir in 1988 and gave a video testimony in 2006.", "מילא דפי עד להוריו ולכל ששת אחיו, בשנות ה־50 ושוב בנתניה ב־1999. כתב זיכרונות ב־1988 ומסר עדות וידאו ב־2006."],
      ["In his 2006 video testimony he names his father as Aharon Eliyahu and his mother (the captions hear 'Bila Feiga', probably garbled; the family confirms Bela Malka) née Hershkorn, and lists five siblings: Yosef, Bolek, Rakhel, Beniamin and Nakhche. He says he is the only survivor of the family, and describes his career at Bank Hapoalim in Israel (2:38:23, in Hebrew).", "בעדות הווידאו שלו מ־2006 הוא מציין את אביו כאהרן אליהו ואת אמו (הכתוביות שומעות ׳בילה פייגה׳, כנראה בשיבוש; המשפחה מאשרת בלה מלכה) לבית הרשקורן, ומונה חמישה אחים: יוסף, בולק, רחל, בנימין ונחצ׳ה. הוא אומר שהוא הניצול היחיד של המשפחה, ומתאר את הקריירה שלו בבנק הפועלים בישראל (2:38:23, בעברית)."],
    ], recs: [REG, VIDEO, YV_TX, AR_BW_L, LIST_B, SURV1, SURV2, JG_TRANSPORT, JG_PN, JG_SP, MEM_EN, YT] },
  { id: "shoshana", n: ["Shoshana", "שושנה"], role: ["Tzvi's sister", "אחותו של צבי"], line: ["b. 1923 · Auschwitz 1942", "ילידת 1923 · אושוויץ 1942"], branch: "goldblum", fate: "murdered", ft: ["Murdered at Auschwitz, 1942", "נרצחה באושוויץ, 1942"], ev: "confirmed",
    facts: [["Born 1923 in Lipno; a pupil.", "ילידת 1923 בליפנו; תלמידה."], ["She was born in the same year as Tzvi, so she may have been his twin. No record says so. In the video (0:02:55) Tzvi lists five siblings and a household of nine, and does not name Shoshana or a twin; the captions may have missed a name.", "היא נולדה באותה שנה כמו צבי, ולכן ייתכן שהייתה תאומתו. שום רישום אינו אומר זאת. בסרטון (0:02:55) צבי מונה חמישה אחים ובית של תשע נפשות, ואינו מזכיר את שושנה או תאומה; ייתכן שהכתוביות החמיצו שם."]], recs: [SHOSHANA] },
  { id: "yosef", n: ["Yosef", "יוסף"], role: ["Tzvi's eldest brother", "אחיו הבכור של צבי"], line: ["b. about 1916–17 (video) · Auschwitz", "יליד 1916–17 בערך (סרטון) · אושוויץ"], branch: "goldblum", fate: "murdered", ft: ["Murdered at Auschwitz, 1944", "נרצח באושוויץ, 1944"], ev: "confirmed",
    facts: [["The 1950s page Tzvi filed: born 1928 in Lipno (the year is written over), a student; Auschwitz, 1944.", "הדף שמילא צבי בשנות ה־50: יליד 1928 בליפנו (השנה כתובה מעל מחיקה), תלמיד; אושוויץ, 1944."], ["The 1999 page Tzvi filed: age 25 at death, an accountant, single, a member of HaNoar HaTzioni; Auschwitz. The year of death is written over and hard to read.", "הדף שמילא צבי ב־1999: בן 25 במותו, רואה חשבון, רווק, חבר בנוער הציוני; אושוויץ. שנת המוות כתובה מעל מחיקה וקשה לקריאה."], ["The memoir calls Joseph an older brother who fled to Russia, returned to Poland and was murdered. The page and the memoir differ.", "בזיכרונות יוסף הוא אח גדול שברח לרוסיה, חזר לפולין ונרצח. הדף והזיכרונות חלוקים."], ["In the video (0:02:55, 0:40:00, 1:02:00) Tzvi lists Yosef first among his siblings, as the eldest, about 22–23 when the war began, and the interviewer names him as the brother who was with Tzvi at the border camp, in Ostrowiec and at Birkenau. This backs the 1999 page and the memoir, not 'born 1928'. In autumn 1944 the brother was taken to another camp and Tzvi never saw him again (1:52:30).", "בסרטון (0:02:55, 0:40:00, 1:02:00) צבי מונה את יוסף ראשון בין אחיו, כבכור, בן 22–23 בערך כשפרצה המלחמה, והמראיינת מזכירה אותו כאח שהיה עם צבי במחנה הגבול, באוסטרובייץ ובבירקנאו. זה תומך בדף מ־1999 ובזיכרונות, לא ב׳יליד 1928׳. בסתיו 1944 נלקח האח למחנה אחר וצבי לא ראה אותו עוד (1:52:30)."]], recs: [YOSEF, MEM_EN] },
  { id: "beniamin", n: ["Beniamin", "בנימין"], role: ["Tzvi's younger brother", "אחיו הצעיר של צבי"], line: ["Age 11 · Treblinka 1942", "בן 11 · טרבלינקה 1942"], branch: "goldblum", fate: "murdered", ft: ["Murdered at Treblinka, 1942", "נרצח בטרבלינקה, 1942"], ev: "confirmed",
    facts: [["Age 11; born in Lipno; in the Piotrków ghetto.", "בן 11; יליד ליפנו; בגטו פיוטרקוב."], ["The 1999 page Tzvi filed calls him a pupil and a member of HaNoar HaTzioni. On the 1950s page for their father he is listed as 'Beniamin 11'.", "בדף שמילא צבי ב־1999 הוא תלמיד וחבר בנוער הציוני. בדף משנות ה־50 על אביהם הוא רשום 'בנימין 11'."], ["There are two pages. The second writes his mother as 'Kela' Malka and shows no relationship; it is probably the same boy (inference).", "יש שני דפים. בשני אמו רשומה כ'קלה' מלכה והקרבה לא צוינה; כנראה אותו ילד (הסקה)."], ["Probably the 'younger brother' in the memoir (inference).", "כנראה 'האח הצעיר' שבזיכרונות (הסקה)."]], recs: [BEN1, BEN2] },
  { id: "nikha", n: ["Nikha (Nekha, Nakhche)", "ניחה (נחה, נחצ'ה)"], role: ["Tzvi's youngest sister", "אחותו הצעירה של צבי"], line: ["Age 6 · Treblinka 1942", "בת 6 · טרבלינקה 1942"], branch: "goldblum", fate: "murdered", ft: ["Murdered at Treblinka, 1942", "נרצחה בטרבלינקה, 1942"], ev: "confirmed",
    facts: [["Age 6. The page was filed by Tzvi Goldblum (item 8914436).", "בת 6. את הדף מילא צבי גולדבלום (פריט 8914436)."], ["She may have been named after her grandmother, Nikha Nakhche Hershkorn (inference).", "ייתכן שנקראה על שם סבתה, ניחה נחצ'ה הרשקורן (הסקה)."]], recs: [NIKHA] },
  { id: "rachel", n: ["Rachel (Rakhel) Goldblum, née Guterman", "רחל גולדבלום לבית גוטרמן"], role: ["Gidon's maternal grandmother", "סבתו של גדעון מצד אמו"], line: ["From Sosnowiec · survived", "מסוסנוביץ · שרדה"], branch: "guterman", fate: "survived", ft: ["Survived; her wartime path is not yet known", "שרדה; דרכה במלחמה עדיין לא ידועה"], ev: "confirmed", tab: "rachel",
    facts: [
      ["Daughter of Kalman Guterman of Sosnowiec and of Malka Guterman. The family remembers the name as Guttman or Gutterman, from 'Sosnovich'; Sosnovitz is the Yiddish name of Sosnowiec.", "בתם של קלמן גוטרמן מסוסנוביץ ושל מלכה גוטרמן. במשפחה זכור השם גוטמן או גוטרמן, מסוסנוביץ."],
      ["Civil marriage to Tzvi on 26 March 1949 in Goslar, per written replies of 11 December 2026 from the Stadtarchiv Goslar and the Standesamt Goslar. The certificate itself has not been seen. Whether there was an earlier Jewish wedding, and its date, is not known. They came to Israel with their daughter in 1949, arriving on 19 Aug 1949 aboard the Anna Marie (immigrant lists).", "נישואים אזרחיים לצבי ב־26 במרץ 1949 בגוסלר, לפי תשובות בכתב מ־11 בדצמבר 2026 מארכיון העיר גוסלר וממשרד הרישום בגוסלר. התעודה עצמה לא נראתה. לא ידוע אם הייתה חופה יהודית מוקדמת יותר, ומה היה תאריכה. עלו לישראל עם בתם ב־1949, והגיעו ב־19 באוגוסט 1949 באונייה אנה מרי (רשימות העולים)."],
      ["Filed Pages of Testimony for her father and for Malka Guterman; her father's page also lists David and Karola as his children.", "מילאה דפי עד לאביה ולמלכה גוטרמן; בדף של אביה רשומים גם דוד וקרולה כילדיו."],
      ["Probably the Rachela Goldblum of a 1949 IRO card: born 25 May 1923 in Sosnowiec, a housewife, a family member of 'Goldblum, Henry[k]', registered on 22 Apr 1949 at '45, DPACS, Holme'.", "כנראה רחלה גולדבלום מכרטיס IRO משנת 1949: ילידת 25 במאי 1923 בסוסנוביץ, עקרת בית, בת משפחה של 'Goldblum, Henry[k]', נרשמה ב־22 באפריל 1949 ב־'45, DPACS, Holme'."],
    ], recs: [KALMAN, AR_DP_L, VIDEO] },
  { id: "david", n: ["David Guterman", "דוד גוטרמן"], role: ["Rachel's brother", "אחיה של רחל"], line: ["Age 17 · Auschwitz", "בן 17 · אושוויץ"], branch: "guterman", fate: "murdered", ft: ["Murdered at Auschwitz", "נרצח באושוויץ"], ev: "confirmed", facts: [["Age 17; father Kalman; Sosnowiec.", "בן 17; אביו קלמן; סוסנוביץ."], ["Listed as 'David 17' among Kalman's children under 18 on the page Rachel filed for her father; Yad Vashem made his record from that page. Whether he was a full or half brother is not shown.", "רשום 'דוד 17' בין ילדיו של קלמן מתחת לגיל 18 בדף שמילאה רחל לאביה; יד ושם יצרה את הרישום שלו מאותו דף. אם היה אח מלא או למחצה לא מצוין."]], recs: [DAVID] },
  { id: "karola", n: ["Karola Guterman", "קרולה גוטרמן"], role: ["Rachel's sister", "אחותה של רחל"], line: ["Age 11 · Auschwitz", "בת 11 · אושוויץ"], branch: "guterman", fate: "murdered", ft: ["Murdered at Auschwitz", "נרצחה באושוויץ"], ev: "confirmed", facts: [["Age 11; father Kalman; Sosnowiec.", "בת 11; אביה קלמן; סוסנוביץ."], ["Listed as 'Karola 11' among Kalman's children under 18 on the page Rachel filed for her father; Yad Vashem made her record from that page. Whether she was a full or half sister is not shown.", "רשומה 'קרולה 11' בין ילדיו של קלמן מתחת לגיל 18 בדף שמילאה רחל לאביה; יד ושם יצרה את הרישום שלה מאותו דף. אם הייתה אחות מלאה או למחצה לא מצוין."]], recs: [KAROLA] },
  { id: "belad", n: ["Bela (Bella-Malka)", "בלה (בלה-מלכה)"], role: ["Tzvi and Rachel's first daughter", "בתם הבכורה של צבי ורחל"], line: ["Born 13 Apr 1947, Goslar", "נולדה ב־13.4.1947 בגוסלר"], branch: "next", fate: "family", ft: ["Next generation", "הדור הבא"], ev: "confirmed",
    facts: [["The 1947 Goslar list of registered Jews gives 'Goldblum Bella-Malka, 13.4.47, Goslar', at Gundenstr. 1 with Rachela (confirmed). The family remembers her as born in the DP camp; the list names Goslar as her birthplace.", "רשימת היהודים הרשומים בגוסלר מ־1947 נותנת 'Goldblum Bella-Malka, 13.4.47, Goslar', ב־Gundenstr. 1 עם רחלה (מאומת). במשפחה זוכרים שנולדה במחנה העקורים; ברשימה מקום הלידה הוא גוסלר."], ["The daughter who came to Israel with Tzvi and Rachel in 1949, as the video testimony summary says, would be Bela; the two accounts fit.", "הבת שעלתה עם צבי ורחל לישראל ב־1949, כפי שאומר תקציר עדות הווידאו, היא בלה; שני המקורות תואמים."], ["Her full name, Bella-Malka, is the same as that of Tzvi's mother, Bela Malka, murdered at Treblinka in 1942. So she was very probably named after her grandmother (probable; no record says so).", "שמה המלא, בלה-מלכה, זהה לשם אמו של צבי, בלה מלכה, שנרצחה בטרבלינקה ב־1942. לכן כמעט בוודאות נקראה על שם סבתה (סביר; אין רישום שאומר זאת)."]], recs: [AR_GOS3, VIDEO] },
  { id: "avivit", n: ["Avivit", "אביבית"], role: ["Tzvi and Rachel's second daughter; Gidon's mother", "בתם השנייה של צבי ורחל; אמו של גדעון"], line: ["Born 1956 in Israel", "נולדה ב־1956 בישראל"], branch: "next", fate: "family", ft: ["Next generation", "הדור הבא"], ev: "family",
    facts: [["Born in Israel in 1956 (family account).", "נולדה בישראל ב־1956 (לפי המשפחה)."], ["Gidon's mother (family account).", "אמו של גדעון (לפי המשפחה)."]], recs: [] },
  { id: "gidon", n: ["Gidon Studinski", "גדעון סטודינסקי"], role: ["Son of Ofer Studinski and Avivit née Goldblum; who put this page together", "בנם של עופר סטודינסקי ואביבית לבית גולדבלום; שאסף את הדף הזה"], line: ["Connects both halves of the tree · author of this page", "מחבר את שני חצאי העץ · מחבר הדף"], branch: "next", fate: "family", ft: ["Next generation", "הדור הבא"], ev: "family",
    facts: [["Son of Avivit née Goldblum and Ofer Studinski, and a grandson of Tzvi and Rachel on his mother's side and of Gidon Studinski (b. 1929) and Rimona née Gerber on his father's side. This family history is his project.", "בנם של אביבית לבית גולדבלום ועופר סטודינסקי, ונכדם של צבי ורחל מצד אמו ושל גדעון סטודינסקי (יליד 1929) ורימונה לבית גרבר מצד אביו. תולדות המשפחה האלה הן הפרויקט שלו."], ["In 1988 Tzvi wrote that he had two daughters and six grandchildren.", "ב־1988 כתב צבי שיש לו שתי בנות ושישה נכדים."]], recs: [MEM_EN] },
  { id: "aharon-father", n: ["Unnamed father of Aharon", "אב לא ידוע בשמו של אהרן"], role: ["Tzvi's paternal grandfather; lived in Piotrków", "סבו של צבי מצד אביו; גר בפיוטרקוב"], line: ["Unnamed · Piotrków · testimony", "ללא שם · פיוטרקוב · עדות"], branch: "goldblum", fate: "unknown", ft: ["Fate not recorded", "הגורל לא מתועד"], ev: "memoir", unnamed: true,
    facts: [["In his 2006 testimony Tzvi says that on his father's side there were also relatives, grandfather, uncles and aunts, not in Lipno but in Piotrków Trybunalski. The memoir says the family fled to Piotrków, where his father's family resided.", "בעדותו מ־2006 צבי אומר שגם מצד אביו היו קרובים, סבא, דודים ודודות, לא בליפנו אלא בפיוטרקוב טריבונלסקי. בזיכרונות נאמר שהמשפחה ברחה לפיוטרקוב, שם גרה משפחת אביו."], ["No name is given. Aharon's own Pages of Testimony leave his parents blank. This node records the unnamed grandfather from the testimony only.", "לא נמסר שם. דפי העד של אהרן עצמו משאירים את הוריו ריקים. הצומת הזה מתעד רק את הסב חסר השם מן העדות."]], recs: [YT_KIN, YT, MEM_EN, AHARON] },
  { id: "aharon-siblings", n: ["Unnamed siblings of Aharon", "אחים ואחות לא ידועים בשמם של אהרן"], role: ["Two brothers and a sister of Tzvi's father, in Piotrków", "שני אחים ואחות של אביו של צבי, בפיוטרקוב"], line: ["Unnamed · one brother killed 1939", "ללא שם · אח אחד נהרג ב־1939"], branch: "goldblum", fate: "unknown", ft: ["One brother killed in the 1939 bombing of Piotrków; the others not recorded", "אח אחד נהרג בהפצצת פיוטרקוב ב־1939; על האחרים לא נמסר"], ev: "memoir", unnamed: true,
    facts: [["Tzvi says he thinks his father had two brothers and a sister. One of his father's brothers was killed in the bombing of Piotrków. No names are given.", "צבי אומר שנדמה לו שלאביו היו שני אחים ואחות. אחד מאחי אביו נהרג בהפצצת פיוטרקוב. לא נמסרו שמות."], ["These relatives are from family testimony, not from a civil record. Names are not invented here.", "הקרובים האלה לקוחים מעדות משפחתית, לא מרישום אזרחי. לא הומצאו כאן שמות."]], recs: [YT_UNCLES, YT] },
  { id: "aharon-widow", n: ["Unnamed widow of Aharon's brother", "אלמנה לא ידועה בשמה של אחי אהרן"], role: ["Widow of the brother killed in 1939; the family lived with her", "אלמנתו של האח שנהרג ב־1939; המשפחה גרה אצלה"], line: ["Unnamed · Piotrków ghetto · testimony", "ללא שם · גטו פיוטרקוב · עדות"], branch: "goldblum", fate: "unknown", ft: ["Fate not recorded", "הגורל לא מתועד"], ev: "memoir", unnamed: true,
    facts: [["After one of Aharon's brothers was killed in the 1939 bombing of Piotrków, Tzvi says the family lived with that brother's widow. Her name is not given.", "אחרי שאחד מאחי אהרן נהרג בהפצצת פיוטרקוב ב־1939, צבי אומר שהמשפחה גרה אצל אלמנתו של אותו אח. שמה לא נמסר."]], recs: [YT_UNCLES, YT] },
  { id: "bela-kin", n: ["Unnamed Lipno relatives of Bela Malka", "קרובים לא ידועים בשמם של בלה מלכה בליפנו"], role: ["Two sisters, one brother, and cousins of Tzvi on his mother's side", "שתי אחיות, אח אחד ובני דודים של צבי מצד אמו"], line: ["Unnamed · Lipno · testimony", "ללא שם · ליפנו · עדות"], branch: "hershkorn", fate: "unknown", ft: ["Fate not recorded", "הגורל לא מתועד"], ev: "memoir", unnamed: true,
    facts: [["In the 2006 testimony Tzvi says that on his mother's side there were two aunts and an uncle, and cousins his age who were good friends. Later he mentions one aunt. No names are given.", "בעדות מ־2006 צבי אומר שמצד אמו היו שתי דודות ודוד, ובני דודים בגילו שהיו חברים טובים. בהמשך הוא מזכיר דודה אחת. לא נמסרו שמות."], ["These are Bela Malka's siblings and their children, recorded here without invented names.", "אלה אחיה ואחיותיה של בלה מלכה וילדיהם, מתועדים כאן בלי שמות מומצאים."]], recs: [YT_KIN, YT] },
  { id: "aryeh", n: ["Aryeh (HaKohen) Studinski", "אריה (הכהן) סטודינסקי"], role: ["Father of Gidon Studinski (b. 1929); great-grandfather of Gidon", "אביו של גדעון סטודינסקי (יליד 1929); סבא־רבא של גדעון"], line: ["Kohen · Berlin · buried in Berlin", "כהן · ברלין · נקבר בברלין"], branch: "studinski", fate: "died", ft: ["Buried in Berlin (family account)", "נקבר בברלין (לפי המשפחה)"], ev: "family",
    facts: [["Named as the father of the groom, גדעון סטודינסקי, on the 20 Jan 1953 Tel Aviv-Jaffa Rabbinate marriage certificate no. 87278, together with Esther.", "נקוב כאבי החתן, גדעון סטודינסקי, בתעודת הנישואים של רבנות תל אביב־יפו מ־20 בינואר 1953, מס' 87278, יחד עם אסתר."], ["The family remembers him as Aryeh HaKohen, and that he and Esther are buried in Berlin. No new civil record of Aryeh or Esther was found in this search.", "במשפחה זוכרים אותו כאריה הכהן, ושהוא ואסתר קבורים בברלין. בחיפוש זה לא נמצא רישום אזרחי חדש של אריה או של אסתר."], ["He is not identified with other Studinskis found in Berlin or Holon records; those remain unlinked.", "הוא אינו מזוהה עם בני סטודינסקי אחרים שנמצאו ברישומי ברלין או חולון; אלה נשארים בלי קישור."]], recs: [] },
  { id: "esther", n: ["Esther Studinski", "אסתר סטודינסקי"], role: ["Mother of Gidon Studinski (b. 1929); great-grandmother of Gidon", "אמו של גדעון סטודינסקי (יליד 1929); סבתא־רבתא של גדעון"], line: ["Berlin · buried in Berlin", "ברלין · נקברה בברלין"], branch: "studinski", fate: "died", ft: ["Buried in Berlin (family account)", "נקברה בברלין (לפי המשפחה)"], ev: "family",
    facts: [["Named as the mother of the groom on the 20 Jan 1953 marriage certificate no. 87278, together with Aryeh.", "נקובה כאם החתן בתעודת הנישואים מ־20 בינואר 1953, מס' 87278, יחד עם אריה."], ["The family remembers that she lived in Berlin after the war and is buried there. She is not the Esther Studinski buried in Holon (d. 1992), who has no documented link to this family.", "במשפחה זוכרים שגרה בברלין אחרי המלחמה ונקברה שם. היא אינה אסתר סטודינסקי הקבורה בחולון (נפטרה 1992), שאין לה קשר מתועד למשפחה זו."]], recs: [] },
  { id: "gidon-sr", n: ["Gidon Studinski", "גדעון סטודינסקי"], role: ["Paternal grandfather; son of Aryeh and Esther; husband of Rimona", "סבא מצד האב; בנם של אריה ואסתר; בעלה של רימונה"], line: ["b. 1929 Germany · d. 12 Jul 1978", "יליד 1929 בגרמניה · נפטר 12.7.1978"], branch: "studinski", fate: "died", ft: ["Died 12 Jul 1978; buried HaDarom (Holon–Bat Yam)", "נפטר ב־12 ביולי 1978; נקבר בהדרום (חולון–בת ים)"], ev: "confirmed",
    facts: [["The 20 Jan 1953 marriage certificate names the groom גדעון סטודינסקי, born 1929, parents Aryeh and Esther. The family gives his birthplace as Germany.", "תעודת הנישואים מ־20 בינואר 1953 נוקבת בחתן גדעון סטודינסקי, יליד 1929, הוריו אריה ואסתר. המשפחה נותנת את מקום לידתו כגרמניה."], ["The Gush Dan burial list records Gidon Studinski, died 12 Jul 1978, HaDarom (Holon–Bat Yam), block 17 / area 1 / row 19 / plot 43.", "רשימת הקבורה של גוש דן רושמת את גדעון סטודינסקי, נפטר ב־12 ביולי 1978, הדרום (חולון–בת ים), גוש 17 / אזור 1 / שורה 19 / חלקה 43."], ["He married Rimona née Gerber on 20 Jan 1953 (Tel Aviv-Jaffa Rabbinate no. 87278). Their son is Ofer Studinski.", "נישא לרימונה לבית גרבר ב־20 בינואר 1953 (רבנות תל אביב־יפו מס' 87278). בנם הוא עופר סטודינסקי."]], recs: [] },
  { id: "rimona", n: ["Rimona Studinski, née Gerber", "רימונה סטודינסקי לבית גרבר"], role: ["Paternal grandmother; daughter of Shlomo and Sarah Gerber; wife of Gidon (b. 1929)", "סבתא מצד האב; בתם של שלמה ושרה גרבר; אשתו של גדעון (יליד 1929)"], line: ["b. 1933 Israel · d. 12 Jul 1997", "ילידת 1933 בישראל · נפטרה 12.7.1997"], branch: "gerber", fate: "died", ft: ["Died 12 Jul 1997; buried Yarkon", "נפטרה ב־12 ביולי 1997; נקברה בירקון"], ev: "confirmed",
    facts: [["The 20 Jan 1953 marriage certificate names the bride רימונה גרבר, born 1933, parents Shlomo and Sarah. The family gives her birthplace as Israel.", "תעודת הנישואים מ־20 בינואר 1953 נוקבת בכלה רימונה גרבר, ילידת 1933, הוריה שלמה ושרה. המשפחה נותנת את מקום לידתה כישראל."], ["The Gush Dan burial list records Rimona Studinski, died 12 Jul 1997, Yarkon, 8 / 1 / 3 / 82.", "רשימת הקבורה של גוש דן רושמת את רימונה סטודינסקי, נפטרה ב־12 ביולי 1997, ירקון, 8 / 1 / 3 / 82."], ["A Hanna Studinski with the same death date and cemetery is an unconfirmed lead and is not treated as her here.", "חנה סטודינסקי עם אותו תאריך מוות ואותו בית עלמין היא כיוון לא מאומת, ואינה מזוהה כאן איתה."]], recs: [] },
  { id: "shlomo", n: ["Shlomo Gerber", "שלמה גרבר"], role: ["Father of Rimona; great-grandfather of Gidon", "אביה של רימונה; סבא־רבא של גדעון"], line: ["Tel Aviv · d. 4 Jan 1986", "תל אביב · נפטר 4.1.1986"], branch: "gerber", fate: "died", ft: ["Died 4 Jan 1986; buried HaDarom (Holon–Bat Yam)", "נפטר ב־4 בינואר 1986; נקבר בהדרום (חולון–בת ים)"], ev: "confirmed",
    facts: [["Named as the father of the bride, רימונה גרבר, on the 20 Jan 1953 marriage certificate no. 87278, together with Sarah. Listed in Tel Aviv at that marriage.", "נקוב כאבי הכלה, רימונה גרבר, בתעודת הנישואים מ־20 בינואר 1953, מס' 87278, יחד עם שרה. רשום בתל אביב בנישואים אלה."], ["The Gush Dan burial list records Shlomo Gerber, died 4 Jan 1986, HaDarom, row 19, plot 42, beside Sarah (plot 41) and their son-in-law Gidon Studinski (plot 43). The list itself does not state the relationship; the shared row fits the family connection.", "רשימת הקבורה של גוש דן רושמת את שלמה גרבר, נפטר ב־4 בינואר 1986, הדרום, שורה 19, חלקה 42, ליד שרה (חלקה 41) וחתנם גדעון סטודינסקי (חלקה 43). הרשימה עצמה אינה מציינת את הקרבה; השורה המשותפת מתאימה לקשר המשפחתי."]], recs: [] },
  { id: "sarah", n: ["Sarah Gerber", "שרה גרבר"], role: ["Mother of Rimona; great-grandmother of Gidon", "אמה של רימונה; סבתא־רבתא של גדעון"], line: ["Tel Aviv · d. 11 Feb 1979", "תל אביב · נפטרה 11.2.1979"], branch: "gerber", fate: "died", ft: ["Died 11 Feb 1979; buried HaDarom (Holon–Bat Yam)", "נפטרה ב־11 בפברואר 1979; נקברה בהדרום (חולון–בת ים)"], ev: "confirmed",
    facts: [["Named as the mother of the bride on the 20 Jan 1953 marriage certificate no. 87278, together with Shlomo. Listed in Tel Aviv at that marriage.", "נקובה כאם הכלה בתעודת הנישואים מ־20 בינואר 1953, מס' 87278, יחד עם שלמה. רשומה בתל אביב בנישואים אלה."], ["The Gush Dan burial list records Sarah Gerber, died 11 Feb 1979, HaDarom, row 19, plot 41.", "רשימת הקבורה של גוש דן רושמת את שרה גרבר, נפטרה ב־11 בפברואר 1979, הדרום, שורה 19, חלקה 41."]], recs: [] },
  { id: "ofer", n: ["Ofer Studinski", "עופר סטודינסקי"], role: ["Father of Gidon; son of Gidon (b. 1929) and Rimona; husband of Avivit", "אביו של גדעון; בנם של גדעון (יליד 1929) ורימונה; בעלה של אביבית"], line: ["Israel · living", "ישראל · בחיים"], branch: "studinski", fate: "family", ft: ["Next generation", "הדור הבא"], ev: "family",
    facts: [["Son of Gidon Studinski (b. 1929) and Rimona née Gerber, and husband of Avivit née Goldblum (family account).", "בנם של גדעון סטודינסקי (יליד 1929) ורימונה לבית גרבר, ובעלה של אביבית לבית גולדבלום (לפי המשפחה)."], ["He is the link from the paternal Studinski–Gerber half of the tree to Gidon, who also belongs to the maternal Goldblum–Guterman half.", "הוא החוליה מחצי העץ של סטודינסקי–גרבר מצד האב אל גדעון, ששייך גם לחצי גולדבלום–גוטרמן מצד האם."]], recs: [] },
];
const GOLDBLUM_KIDS = ["bolek", "rakhel", "tzvi", "shoshana", "yosef", "beniamin", "nikha"];
const GUTERMAN_KIDS = ["rachel", "david", "karola"];

const FAM4: { id: string; n: B; r: B; ev: Ev; f: B; rec: Lk }[] = [
  { id: "490411", n: ["Kalman Guterman", "קלמן גוטרמן"], r: ["Father", "אב"], ev: "confirmed", rec: KALMAN, f: ["Born 1887 in Sosnowiec; married; a shoe merchant. Parents Yosef 'Khersh' and Sara. Murdered at Auschwitz in 1941, per the page. Rachel filed it as his daughter, which is what confirms her maiden name.", "יליד 1887 בסוסנוביץ; נשוי; סוחר נעליים. הוריו יוסף (Khersh) ושרה. נרצח באושוויץ ב־1941, לפי הדף. רחל מילאה אותו כבתו, וזה מה שמאשר את שם נעוריה."] },
  { id: "8770614", n: ["David Guterman", "דוד גוטרמן"], r: ["Her brother", "אחיה"], ev: "confirmed", rec: DAVID, f: ["Age 17; Sosnowiec. Murdered at Auschwitz. Listed as 'David 17' among Kalman's children on the page Rachel filed for her father; his record comes from that page.", "בן 17; סוסנוביץ. נרצח באושוויץ. רשום 'דוד 17' בין ילדיו של קלמן בדף שמילאה רחל לאביה; הרישום שלו נוצר מאותו דף."] },
  { id: "8770613", n: ["Karola Guterman", "קרולה גוטרמן"], r: ["Her sister", "אחותה"], ev: "confirmed", rec: KAROLA, f: ["Age 11; Sosnowiec. Murdered at Auschwitz. Listed as 'Karola 11' among Kalman's children on the page Rachel filed for her father; her record comes from that page.", "בת 11; סוסנוביץ. נרצחה באושוויץ. רשומה 'קרולה 11' בין ילדיו של קלמן בדף שמילאה רחל לאביה; הרישום שלה נוצר מאותו דף."] },
  { id: "1997012", n: ["Malka (Malca) Guterman", "מלכה (Malca) גוטרמן"], r: ["Her mother", "אמה"], ev: "confirmed", rec: MALKA, f: ["Born 1890 in Chrzanów; lived in Sosnowiec; her mother is listed as Sarka, a different woman from Kalman's mother Sara. Died at Auschwitz in 1944. Rachel filed the page. The handwritten relationship line is read as 'אמא' (mother). The October 1940 Judenrat note on T64864 names Malka Guterman as Kalman's wife. Her maiden name is still unknown.", "ילידת 1890 בחז'נוב; גרה בסוסנוביץ; אמה רשומה כסרקה (Sarka), אישה אחרת משרה, אמו של קלמן. מתה באושוויץ ב־1944. רחל מילאה את הדף. שורת הקרבה בכתב יד נקראת 'אמא'. הערת היודנראט מאוקטובר 1940 ב־T64864 מציינת את מלכה גוטרמן כאשתו של קלמן. שם הנעורים שלה עדיין לא ידוע."] },
];

const STAGES: { w: B; ti: B; tx: B; ls: Lk[] }[] = [
  { w: ["1938", "1938"], ti: ["Before the war", "לפני המלחמה"], tx: ["28,893 Jews lived in Sosnowiec, in the Zagłębie region of southwestern Poland near the German border.", "בסוסנוביץ, באזור זגלמביה שבדרום-מערב פולין סמוך לגבול גרמניה, חיו 28,893 יהודים."], ls: [SOS_VS, SOS_PINKAS] },
  { w: ["Sept 1939", "ספטמבר 1939"], ti: ["Occupation", "הכיבוש"], tx: ["German forces entered on 4 September 1939. The next day the Jewish men were called to the city square and fired upon.", "הכוחות הגרמניים נכנסו ב־4 בספטמבר 1939. למחרת זומנו הגברים היהודים לכיכר העיר ונורו."], ls: [SOS_PINKAS] },
  { w: ["1940", "1940"], ti: ["Refugees and forced labour", "פליטים ועבודת כפייה"], tx: ["On 1 October 1940 there were 23,319 Jews. From 1940 the town was a centre of forced labour under Albrecht Schmelt.", "ב־1 באוקטובר 1940 חיו בעיר 23,319 יהודים. מ־1940 הייתה העיר מרכז לעבודת כפייה בניהולו של אלברכט שמלט."], ls: [SOS_VS] },
  { w: ["Mar 1941", "מרץ 1941"], ti: ["Labour at Auschwitz", "עבודה באושוויץ"], tx: ["Some Sosnowiec Jews were sent to help build Auschwitz-Birkenau. Kalman Guterman's page gives his death at Auschwitz in 1941.", "יהודים אחדים מסוסנוביץ נשלחו לסייע בבניית אושוויץ-בירקנאו. בדף של קלמן גוטרמן רשום מותו באושוויץ ב־1941."], ls: [SOS_VS, KALMAN] },
  { w: ["May–Jun 1942", "מאי–יוני 1942"], ti: ["First deportations", "הגירושים הראשונים"], tx: ["About 3,600 Jews were deported to Auschwitz in May 1942 and more than 2,000 in June.", "כ־3,600 יהודים גורשו לאושוויץ במאי 1942, ויותר מ־2,000 ביוני."], ls: [SOS_VS, SOS_PINKAS] },
  { w: ["12 Aug 1942", "12 באוגוסט 1942"], ti: ["The stadium selection", "הסלקציה באצטדיון"], tx: ["The Jews were ordered to report with their work permits; the stadium on Mireckiego Avenue was one of the assembly points, and many were deported to Auschwitz.", "היהודים נצטוו להתייצב עם אישורי העבודה שלהם; האצטדיון בשדרות מירצקיגו היה אחת מנקודות הריכוז, ורבים גורשו לאושוויץ."], ls: [SOS_STADIUM, SOS_VS] },
  { w: ["15 Mar 1943", "15 במרץ 1943"], ti: ["Into the ghettos", "אל הגטאות"], tx: ["About 14,000 Jews were moved into the Środula ghetto and about 6,000 into Stary Sosnowiec.", "כ־14,000 יהודים הועברו לגטו שרודולה וכ־6,000 לסוסנוביץ העתיקה (Stary Sosnowiec)."], ls: [SOS_PINKAS] },
  { w: ["1–6 Aug 1943", "1–6 באוגוסט 1943"], ti: ["Liquidation of Środula", "חיסול שרודולה"], tx: ["About 10,000 people were deported to Auschwitz.", "כ־10,000 איש גורשו לאושוויץ."], ls: [SOS_GHETTO, SOS_PINKAS] },
  { w: ["Dec 1943–Jan 1944", "דצמבר 1943 – ינואר 1944"], ti: ["The last deportations", "הגירושים האחרונים"], tx: ["800 remaining labourers were sent to Auschwitz on 7 December 1943, and the last group, about 400, on 15 January 1944.", "800 עובדים שנותרו נשלחו לאושוויץ ב־7 בדצמבר 1943, והקבוצה האחרונה, כ־400 איש, ב־15 בינואר 1944."], ls: [SOS_PINKAS, SOS_GHETTO] },
];

type Who = "tzvi" | "rachel" | "goldblum" | "guterman" | "history";
const WHO_L: Record<Who, B> = { tzvi: ["Tzvi", "צבי"], rachel: ["Rachel", "רחל"], goldblum: ["Tzvi's family", "משפחת צבי"], guterman: ["Rachel's family", "משפחת רחל"], history: ["Town history", "תולדות הערים"] };
const WHO_COL: Record<Who, string> = { tzvi: C.goldblum, rachel: C.guterman, goldblum: C.hershkorn, guterman: C.gutermanLight, history: C.context };
type Event = { w: B; ti: B; d: B; who: Who[]; pl: string[]; ev: Ev; src: Lk[]; loss?: boolean };
const EVENTS: Event[] = [
  { w: ["1887", "1887"], ti: ["Kalman Guterman is born in Sosnowiec", "קלמן גוטרמן נולד בסוסנוביץ"], d: ["Rachel's father. Later married and a shoe merchant.", "אביה של רחל. לימים נשוי וסוחר נעליים."], who: ["guterman"], pl: ["sosnowiec"], ev: "confirmed", src: [KALMAN] },
  { w: ["1890", "1890"], ti: ["Malka Guterman is born in Chrzanów", "מלכה גוטרמן נולדת בחז'נוב"], d: ["Rachel's mother, per the handwritten relationship on her page and the 1940 household note. She later lived in Sosnowiec. The 1943 list gives Będzin, 17 March 1895.", "אמה של רחל, לפי הקרבה בכתב יד בדף שלה ולפי הערת משק הבית מ־1940. לימים גרה בסוסנוביץ. רשימת 1943 נותנת בנדין, 17 במרץ 1895."], who: ["guterman"], pl: ["chrzanow", "sosnowiec"], ev: "confirmed", src: [MALKA, ZAG_REQ] },
  { w: ["1893", "1893"], ti: ["Aron Eliiasz Goldblum is born in Piotrków Trybunalski", "Aron Eliiasz Goldblum נולד בפיוטרקוב טריבונלסקי"], d: ["JRI-Poland index, akta 106; parents are not shown. Probably Tzvi's father Aharon Eliahu: the name and town fit, and his age of 50 in 1942 points to about 1892.", "אינדקס JRI-Poland, אקט 106; ההורים אינם מופיעים. כנראה אביו של צבי, אהרן אליהו: השם והעיר מתאימים, וגילו, 50 ב־1942, מצביע על שנת לידה בסביבות 1892."], who: ["goldblum"], pl: ["piotrkow"], ev: "probable", src: [JRI_ARON, AHARON] },
  { w: ["1921", "1921"], ti: ["Dov David (Bolek) Goldblum is born in Lipno", "דב דוד (בולק) גולדבלום נולד בליפנו"], d: ["Tzvi's older brother.", "אחיו הגדול של צבי."], who: ["goldblum"], pl: ["lipno"], ev: "confirmed", src: [BOLEK] },
  { w: ["25 May 1923", "25 במאי 1923"], ti: ["Rachel Guterman is born in Sosnowiec", "רחל גוטרמן נולדת בסוסנוביץ"], d: ["Postwar records, including her 1949 IRO card ('25.5.23 Sosnowice/Poland') and the Goslar lists, give 25 May 1923. The February 1943 Środula transfer list gives 25 May 1920. The day and month agree; the year does not. The conflict is unresolved; see Where sources differ.", "רישומים מאחרי המלחמה, כולל כרטיס ה־IRO שלה מ־1949 ('25.5.23 Sosnowice/Poland') ורשימות גוסלר, נותנים 25 במאי 1923. רשימת ההעברה לשרדולה מפברואר 1943 נותנת 25 במאי 1920. היום והחודש זהים; השנה לא. הסתירה לא הוכרעה; ראו היכן המקורות חלוקים."], who: ["rachel"], pl: ["sosnowiec"], ev: "probable", src: [AR_DP_L, ZAG_LIST] },
  { w: ["23 Sep 1923", "23 בספטמבר 1923"], ti: ["Tzvi Hirsh (Henek) Goldblum is born in Lipno", "צבי הירש (הנק) גולדבלום נולד בליפנו"], d: ["To Aharon Eliahu and Bela Malka Goldblum. 23 September 1923 is confirmed by the family (Gidon, Dec 2026). In his own words, as typed in the Yad Vashem transcript of his 2006 interview, 'I was born on 23.9.1923'. The 1945 transport list and two postwar survivor lists agree with the family's date. The Yad Vashem catalogue and his survivor registration give 23 October 1923.", "לאהרן אליהו ולבלה מלכה גולדבלום. 23 בספטמבר 1923 מאומת לפי המשפחה (גדעון, דצמבר 2026). בדבריו שלו, כפי שהוקלדו בתמלול יד ושם של ראיון 2006, ׳נולדתי ב־23.9.1923׳. רשימת המשלוח מ־1945 ושתי רשימות ניצולים מאחרי המלחמה תואמות את תאריך המשפחה. קטלוג יד ושם ורישום הניצולים נותנים 23 באוקטובר 1923."], who: ["tzvi"], pl: ["lipno"], ev: "confirmed", src: [REG, VIDEO, YV_TX] },
  { w: ["1923", "1923"], ti: ["Shoshana Goldblum is born in Lipno", "שושנה גולדבלום נולדת בליפנו"], d: ["Born the same year as Tzvi; she may have been his twin, but no record says so.", "נולדה באותה שנה כמו צבי; ייתכן שהייתה תאומתו, אבל שום רישום אינו אומר זאת."], who: ["goldblum"], pl: ["lipno"], ev: "confirmed", src: [SHOSHANA] },
  { w: ["1928", "1928"], ti: ["Yosef Goldblum is born in Lipno", "יוסף גולדבלום נולד בליפנו"], d: ["Per the 1950s page, a younger brother. The 1999 page (age 25 at death) and the memoir make him an older brother.", "לפי הדף משנות ה־50, אח צעיר. הדף מ־1999 (בן 25 במותו) והזיכרונות עושים אותו לאח גדול."], who: ["goldblum"], pl: ["lipno"], ev: "confirmed", src: [YOSEF, MEM_EN] },
  { w: ["1920s–1939", "שנות ה־20 – 1939"], ti: ["Childhood in Lipno", "ילדות בליפנו"], d: ["A large religious Zionist family; Tzvi belongs to Hanoar Hatzioni. In the memoir: the Maccabi gymnastics club and summer camps; his father is a watchmaker and his mother keeps house. In the video: a family of nine (his parents, his mother's father and six children); his father a goldsmith and watch repairer with a shop at the front of the home; Yiddish with his parents and Polish with his siblings; a Polish state school plus cheder (0:00:24 to 0:16:00).", "משפחה גדולה, דתית וציונית; צבי חבר בהנוער הציוני. בזיכרונות: מועדון ההתעמלות של 'מכבי' ומחנות קיץ; אביו שען ואמו עקרת בית. בסרטון: משפחה של תשע נפשות (הוריו, אבי אמו ושישה ילדים); אביו צורף ומתקן שעונים עם חנות בחזית הבית; יידיש עם הוריו ופולנית עם אחיו; בית ספר ממלכתי פולני וחדר (0:00:24 עד 0:16:00)."], who: ["tzvi"], pl: ["lipno"], ev: "confirmed", src: [VIDEO, MEM_EN, YT] },
  { w: ["Sept 1939", "ספטמבר 1939"], ti: ["War reaches Lipno", "המלחמה מגיעה לליפנו"], d: ["Forced labour for Jewish men. In the memoir, the Jewish men are gathered at the football ground and shot at while their homes are looted; days later the synagogue, about twenty metres from his home, is set on fire. In the video (0:36:00, 0:45:00) Tzvi, 16, is made to serve the Germans, and all men aged 15–65 are summoned to a large market place, where an SS officer speaks and then fires on the crowd. The memoir says the football ground (see where the sources differ).", "עבודת כפייה לגברים היהודים. לפי הזיכרונות, הגברים היהודים מרוכזים במגרש הכדורגל ונורים בזמן שבתיהם נבזזים; כעבור ימים מוצת בית הכנסת, כעשרים מטר מביתו. בסרטון (0:36:00, 0:45:00) צבי, בן 16, נאלץ לשרת את הגרמנים, וכל הגברים בני 15–65 מוזמנים לכיכר שוק גדולה, שם נואם קצין אס־אס ואחר כך יורה בקהל. בזיכרונות: מגרש הכדורגל (ראו היכן המקורות חלוקים)."], who: ["tzvi"], pl: ["lipno"], ev: "confirmed", src: [VIDEO, MEM_EN, LIPNO_VS, YT] },
  { w: ["Sept–Oct 1939", "ספטמבר–אוקטובר 1939"], ti: ["Tzvi's two elder brothers flee to Russia", "שני אחיו הגדולים של צבי בורחים לרוסיה"], d: ["In the video (0:39:44 to 0:42:00), a few days into the war, Yosef (about 22–23) and Bolek (about 19) leave with friends for the Soviet side. Their parents would not leave the family's property, and Tzvi, 16, stayed: he was still a child to them. The memoir says the same. Yosef later comes back and is with Tzvi until autumn 1944 (see below); of Bolek, Tzvi says nothing more.", "בסרטון (0:39:44 עד 0:42:00), כמה ימים אחרי פרוץ המלחמה, יוסף (בן 22–23 בערך) ובולק (בן 19 בערך) יוצאים עם חברים לצד הסובייטי. ההורים לא הסכימו לעזוב את רכוש המשפחה, וצבי, בן 16, נשאר: בעיניהם היה עדיין ילד. גם בזיכרונות כתוב כך. יוסף חוזר אחר כך והוא עם צבי עד סתיו 1944 (ראו להלן); על בולק צבי אינו מספר עוד."], who: ["tzvi", "goldblum"], pl: ["lipno"], ev: "memoir", src: [YT, MEM_EN] },
  { w: ["4 Sept 1939", "4 בספטמבר 1939"], ti: ["German forces enter Sosnowiec", "הכוחות הגרמניים נכנסים לסוסנוביץ"], d: ["The next day all Jewish men are called to the city square and fired upon.", "למחרת מזומנים כל הגברים היהודים לכיכר העיר ונורים."], who: ["history"], pl: ["sosnowiec"], ev: "context", src: [SOS_PINKAS] },
  { w: ["Late 1939", "סוף 1939"], ti: ["The Goldblums leave Lipno for Piotrków Trybunalski", "משפחת גולדבלום עוזבת את ליפנו לפיוטרקוב טריבונלסקי"], d: ["Where Tzvi's father's family lived. Lipno's remaining Jews were expelled between 1 and 21 December 1939. In the video (0:48:34 to 0:51:00) Tzvi says the order came one to three weeks after the September assembly, which is earlier than the December expulsion in Lipno's history; the family crossed a bridge the Poles had blown up. The interviewer suggests they arrived in October.", "שם גרה משפחת אביו של צבי. יהודי ליפנו שנותרו גורשו בין 1 ל־21 בדצמבר 1939. בסרטון (0:48:34 עד 0:51:00) צבי אומר שהצו הגיע שבוע עד שלושה שבועות אחרי ההתכנסות בספטמבר, מוקדם יותר מגירוש דצמבר בתולדות ליפנו; המשפחה חצתה גשר שהפולנים פוצצו. המראיינת מציעה שהגיעו באוקטובר."], who: ["tzvi", "goldblum"], pl: ["lipno", "piotrkow"], ev: "memoir", src: [MEM_EN, LIPNO_VS, YT] },
  { w: ["Late 1939–1940", "סוף 1939 – 1940"], ti: ["Tzvi's grandfather Avraham Yitzhak Hershkorn dies in Piotrków", "סבו של צבי, אברהם יצחק הרשקורן, נפטר בפיוטרקוב"], d: ["Tzvi's mother's father lived with the family and crossed the blown-up bridge with them (0:51:00). Tzvi says he died in Piotrków before Tzvi was taken to the border camp and was buried as a religious Jew (0:52:08, 1:10:02). In the Yad Vashem transcript he is Avraham Yitzhak, spelled הרשהורן, the same surname as his mother's maiden name.", "אבי אמו של צבי גר עם המשפחה וחצה איתה את הגשר המפוצץ (0:51:00). צבי אומר שנפטר בפיוטרקוב לפני שצבי נלקח למחנה הגבול ונקבר כיהודי דתי (0:52:08, 1:10:02). בתמלול יד ושם הוא אברהם יצחק, בכתיב הרשהורן, אותו שם משפחה כשם הנעורים של אמו."], who: ["goldblum"], pl: ["piotrkow"], ev: "memoir", src: [YT, YV_TX] },
  { w: ["1940–1942", "1940–1942"], ti: ["The Piotrków ghetto", "גטו פיוטרקוב"], d: ["Life with relatives and forced labour. Tzvi is taken with an older brother to the Soviet–Polish border to dig, and returns; later he works in a plywood factory. In the video: the ghetto already exists on arrival (0:54:00). In 1940 he and his elder brother, Yosef, are sent to dig anti-tank ditches at Cieszanów ('around Lublin', he says), on the border, for about a year (0:59:00 to 1:08:00). Back in Piotrków in 1941, his parents, two sisters and a little brother are at home (1:09:56), and he works in a plywood factory as helper to the man who sharpens the blades (1:11:41).", "חיים עם קרובים ועבודת כפייה. צבי נלקח עם אח מבוגר לחפור בגבול הסובייטי-פולני, וחוזר; אחר כך הוא עובד במפעל לדיקט. בסרטון: הגטו כבר קיים בהגעתם (0:54:00). ב־1940 הוא ואחיו הגדול יוסף נשלחים לחפור חפירות נגד טנקים בצ׳שנוב (׳בסביבות לובלין׳, כדבריו), בגבול, כשנה (0:59:00 עד 1:08:00). בחזרה בפיוטרקוב ב־1941 בבית הוריו, שתי אחיות ואח קטן (1:09:56), והוא עובד במפעל לדיקט כעוזר לאיש שמשחיז את הלהבים (1:11:41)."], who: ["tzvi"], pl: ["piotrkow", "border"], ev: "confirmed", src: [VIDEO, REG, YT] },
  { w: ["Mar 1941", "מרץ 1941"], ti: ["Sosnowiec Jews are sent to labour at Auschwitz", "יהודי סוסנוביץ נשלחים לעבודה באושוויץ"], d: ["One group from Sosnowiec helps build Auschwitz-Birkenau.", "קבוצה מסוסנוביץ מסייעת בבניית אושוויץ-בירקנאו."], who: ["history"], pl: ["sosnowiec", "auschwitz"], ev: "context", src: [SOS_VS] },
  { w: ["1941", "1941"], ti: ["Kalman Guterman is murdered at Auschwitz", "קלמן גוטרמן נרצח באושוויץ"], d: ["According to the page his daughter Rachel filed. The year may be approximate.", "לפי הדף שמילאה בתו רחל. ייתכן שהשנה משוערת."], who: ["guterman"], pl: ["auschwitz"], ev: "confirmed", src: [KALMAN], loss: true },
  { w: ["May–Jun 1942", "מאי–יוני 1942"], ti: ["Deportations from Sosnowiec", "גירושים מסוסנוביץ"], d: ["About 3,600 Jews are sent to Auschwitz in May and more than 2,000 in June.", "כ־3,600 יהודים נשלחים לאושוויץ במאי, ויותר מ־2,000 ביוני."], who: ["history"], pl: ["sosnowiec", "auschwitz"], ev: "context", src: [SOS_VS] },
  { w: ["12 Aug 1942", "12 באוגוסט 1942"], ti: ["The stadium selection in Sosnowiec", "הסלקציה באצטדיון בסוסנוביץ"], d: ["The Jews of Sosnowiec are ordered to report with their work permits; the stadium on Mireckiego Avenue is one of the assembly points, and many are deported to Auschwitz.", "יהודי סוסנוביץ נצטווים להתייצב עם אישורי העבודה שלהם; האצטדיון בשדרות מירצקיגו הוא אחת מנקודות הריכוז, ורבים מגורשים לאושוויץ."], who: ["history"], pl: ["sosnowiec"], ev: "context", src: [SOS_STADIUM, SOS_VS] },
  { w: ["1942", "1942"], ti: ["Bolek and Shoshana Goldblum are murdered at Auschwitz", "בולק ושושנה גולדבלום נרצחים באושוויץ"], d: ["Per their pages. The memoir says Bulek died in Russia.", "לפי דפי העד. בזיכרונות בולק מת ברוסיה."], who: ["goldblum"], pl: ["auschwitz"], ev: "confirmed", src: [BOLEK, SHOSHANA, MEM_EN], loss: true },
  { w: ["14–21 Oct 1942", "14–21 באוקטובר 1942"], ti: ["Deportation from Piotrków to Treblinka", "הגירוש מפיוטרקוב לטרבלינקה"], d: ["Tzvi's parents Aharon Eliahu and Bela Malka, his sister Rakhel (19), his brother Beniamin (11) and his sister Nikha (6) are murdered at Treblinka in 1942. The pages give only the year; the link to this deportation is an inference. In the video (1:13:00) Tzvi describes the liquidation of the ghetto as seen from his workplace: the workers are held there for several days and return to ruins and bodies. He gives no date and does not name Treblinka. Later (2:24:46) he says he believes he is the only survivor of the family.", "הוריו של צבי, אהרן אליהו ובלה מלכה, אחותו רחל (19), אחיו בנימין (11) ואחותו ניחה (6) נרצחים בטרבלינקה ב־1942. בדפים מופיעה רק השנה; הקישור לגירוש זה הוא הסקה. בסרטון (1:13:00) צבי מתאר את חיסול הגטו כפי שראה אותו ממקום עבודתו: העובדים מוחזקים שם כמה ימים וחוזרים לחורבות ולגופות. הוא אינו נותן תאריך ואינו מזכיר את טרבלינקה. בהמשך (2:24:46) הוא אומר שהוא מאמין שהוא הניצול היחיד של המשפחה."], who: ["goldblum"], pl: ["piotrkow", "treblinka"], ev: "confirmed", src: [AHARON, BELA, RAKHEL, BEN2, NIKHA, PIO_DEP, YT], loss: true },
  { w: ["15 Mar 1943", "15 במרץ 1943"], ti: ["Sosnowiec's Jews are moved into ghettos", "יהודי סוסנוביץ מועברים לגטאות"], d: ["About 14,000 into the Środula ghetto and about 6,000 into the old-town quarter.", "כ־14,000 לגטו שרודולה וכ־6,000 לרובע העיר העתיקה."], who: ["history"], pl: ["sosnowiec"], ev: "context", src: [SOS_PINKAS] },
  { w: ["Summer 1943", "קיץ 1943"], ti: ["Tzvi is sent to Ostrowiec", "צבי נשלח לאוסטרובייץ"], d: ["The remaining Piotrków work block is deported in July 1943. Tzvi works at the Goering railroad car factory in Ostrowiec. In the video (1:21:34 to 1:30:00) the working Jews of the ghetto are moved together to the factory named after Hermann Göring; Tzvi builds and repairs furnaces from fire-bricks, with his brother, under Ukrainian guards. The video thus places the car factory at Ostrowiec, not Auschwitz.", "גוש העבודה שנותר בפיוטרקוב מגורש ביולי 1943. צבי עובד במפעל קרונות הרכבת של גרינג באוסטרובייץ. בסרטון (1:21:34 עד 1:30:00) היהודים העובדים של הגטו מועברים יחד למפעל על שם הרמן גרינג; צבי בונה ומתקן תנורים מלבני שמוט, עם אחיו, תחת שומרים אוקראינים. הסרטון ממקם אפוא את מפעל הקרונות באוסטרובייץ ולא באושוויץ."], who: ["tzvi"], pl: ["piotrkow", "ostrowiec"], ev: "confirmed", src: [VIDEO, PIO_DEP, OSTR, YT] },
  { w: ["1–6 Aug 1943", "1–6 באוגוסט 1943"], ti: ["The Środula ghetto is liquidated", "גטו שרודולה מחוסל"], d: ["About 10,000 Jews are deported to Auschwitz.", "כ־10,000 יהודים מגורשים לאושוויץ."], who: ["history"], pl: ["sosnowiec", "auschwitz"], ev: "context", src: [SOS_GHETTO] },
  { w: ["Date not known", "תאריך לא ידוע"], ti: ["Chrzanów ghetto", "גטו חז'נוב"], d: ["Listed in Tzvi's survivor registration. Where it fits is not yet known.", "מופיע ברישום הניצולים של צבי. עדיין לא ידוע היכן הוא משתלב."], who: ["tzvi"], pl: ["chrzanow"], ev: "pending", src: [REG] },
  { w: ["Date not known", "תאריך לא ידוע"], ti: ["David and Karola Guterman are murdered at Auschwitz", "דוד וקרולה גוטרמן נרצחים באושוויץ"], d: ["Ages 17 and 11, listed as Kalman's children on the page Rachel filed for her father: her brother and sister.", "בני 17 ו־11, רשומים כילדיו של קלמן בדף שמילאה רחל לאביה: אחיה ואחותה."], who: ["guterman"], pl: ["sosnowiec", "auschwitz"], ev: "confirmed", src: [DAVID, KAROLA], loss: true },
  { w: ["Jan 1944", "ינואר 1944"], ti: ["The last Jews of Sosnowiec are sent to Auschwitz", "אחרוני יהודי סוסנוביץ נשלחים לאושוויץ"], d: ["On 15 January 1944 the last group, about 400 people from the Sosnowiec camp, is sent to Auschwitz.", "ב־15 בינואר 1944 נשלחת לאושוויץ הקבוצה האחרונה, כ־400 איש ממחנה סוסנוביץ."], who: ["history"], pl: ["sosnowiec", "auschwitz"], ev: "context", src: [SOS_PINKAS, SOS_GHETTO] },
  { w: ["1944", "1944"], ti: ["Malka Guterman dies at Auschwitz", "מלכה גוטרמן מתה באושוויץ"], d: ["Rachel's mother. Maiden name unknown.", "אמה של רחל. שם הנעורים לא ידוע."], who: ["guterman"], pl: ["auschwitz"], ev: "confirmed", src: [MALKA], loss: true },
  { w: ["Summer 1944", "קיץ 1944"], ti: ["Tzvi is deported to Auschwitz-Birkenau", "צבי מגורש לאושוויץ-בירקנאו"], d: ["He is put to work at Buna. The Ostrowiec camp was liquidated on 3 August 1944 and its inmates sent to Auschwitz. In the video (1:30:57 to 1:43:00) he says he arrived the day after the 'Gypsy camp' was burned, which fits the first days of August 1944 (inference); there was no selection on the ramp; he worked at Buna in construction, with locksmiths and electricians. He first says 'end of 1943' and then accepts 1944.", "הוא מועסק בבונה. מחנה אוסטרובייץ חוסל ב־3 באוגוסט 1944 ואסיריו נשלחו לאושוויץ. בסרטון (1:30:57 עד 1:43:00) הוא אומר שהגיע יום אחרי ששרפו את ׳מחנה הצוענים׳, מה שמתאים לימים הראשונים של אוגוסט 1944 (הסקה); לא הייתה סלקציה ברמפה; הוא עבד בבונה בבנייה, אצל מסגרים וחשמלאים. תחילה הוא אומר ׳סוף 1943׳ ואחר כך מקבל 1944."], who: ["tzvi"], pl: ["ostrowiec", "auschwitz"], ev: "confirmed", src: [VIDEO, MEM_EN, OSTR, YT] },
  { w: ["1944", "1944"], ti: ["Yosef Goldblum is murdered at Auschwitz", "יוסף גולדבלום נרצח באושוויץ"], d: ["Per his page. The memoir tells a different story.", "לפי הדף שלו. בזיכרונות הסיפור שונה."], who: ["goldblum"], pl: ["auschwitz"], ev: "confirmed", src: [YOSEF], loss: true },
  { w: ["Nov 1944", "נובמבר 1944"], ti: ["A selection at Birkenau, and his brother taken away", "סלקציה בבירקנאו, ולקיחת אחיו"], d: ["In the video (1:45:00 to 1:53:00): one morning in November 1944 the block is shut, five SS men arrive and the prisoners file past naked. The French block elder, Marcel, pulls Tzvi out of the line and puts him with those who pass; Tzvi, 'half a Muselmann', has asked himself for sixty years why. Earlier, when tradesmen were wanted, he and his brother registered as locksmiths; the brother was taken and, days later, sent to another camp, and Tzvi never saw him again. Tzvi describes no escape attempt of his own. The catalogue summary's 'failed escape attempt with a brother' seems to refer to something else: his eldest brother's failed attempt to cross into Russia, earlier in Piotrków (0:56:00). The memoir tells a different version: an SS man calls out a prisoner with an identical number.", "בסרטון (1:45:00 עד 1:53:00): בוקר אחד בנובמבר 1944 הבלוק נסגר, חמישה אנשי אס־אס מגיעים והאסירים עוברים ערומים בשורה. ראש הבלוק הצרפתי, מרסל, מושך את צבי מהשורה ומעמיד אותו עם אלה שעוברים; צבי, ׳חצי מוזלמן׳, שואל את עצמו כבר שישים שנה למה. קודם לכן, כשחיפשו בעלי מקצוע, הוא ואחיו נרשמו כמסגרים; האח נלקח וכעבור ימים נשלח למחנה אחר, וצבי לא ראה אותו עוד. צבי אינו מתאר ניסיון בריחה משלו. ׳ניסיון בריחה כושל עם אח׳ מתקציר הקטלוג נראה מתייחס לדבר אחר: ניסיון הבריחה הכושל של אחיו הבכור לעבר רוסיה, קודם לכן בפיוטרקוב (0:56:00). בזיכרונות גרסה אחרת: איש אס־אס קורא לאסיר בעל מספר זהה."], who: ["tzvi"], pl: ["auschwitz"], ev: "memoir", src: [YT, VIDEO, YV_TX, MEM_EN] },
  { w: ["Jan 1945", "ינואר 1945"], ti: ["Evacuation to Buchenwald", "הפינוי לבוכנוולד"], d: ["By train and on foot, in open wagons through Gleiwitz and Czechoslovakia. In the video (2:01:00 to 2:10:00): a march in the snow to a brick factory at Gleiwitz, then a train with 120 or more to a wagon, going back and forth to Prague at dawn, where Czech workers throw bread into the wagons and the prisoners lick snow.", "ברגל וברכבת, בקרונות פתוחים דרך גלייביץ וצ'כוסלובקיה. בסרטון (2:01:00 עד 2:10:00): צעדה בשלג למפעל לבנים בגלייביץ, ואחר כך רכבת עם 120 איש ויותר בקרון, הלוך ושוב עד פראג עם שחר, שם פועלים צ׳כים זורקים לחם לקרונות והאסירים מלקקים שלג."], who: ["tzvi"], pl: ["auschwitz", "buchenwald"], ev: "confirmed", src: [VIDEO, MEM_EN, YT] },
  { w: ["26 Jan 1945", "26 בינואר 1945"], ti: ["Hersz Goldblum on the Auschwitz–Buchenwald transport list", "Hersz Goldblum ברשימת המשלוח מאושוויץ לבוכנוולד"], d: ["Born 23 Sep 1923 in Lipno, per the list, which is also in the JewishGen Holocaust database (JG0161). His Buchenwald cards record the same day: admitted from KL Auschwitz as prisoner 121133, a 'Schlosser'; a printed Auschwitz list gives his Auschwitz number as B-4954. Very likely Tzvi. The list agrees with the family's date, 23 September 1923. The Yad Vashem catalogue and his survivor registration give 23 October 1923.", "יליד 23 בספטמבר 1923 בליפנו, לפי הרשימה, המופיעה גם במאגר השואה של JewishGen (JG0161). כרטיסי בוכנוולד שלו מתעדים את אותו יום: נקלט ממחנה אושוויץ כאסיר 121133, 'Schlosser' (מסגר); רשימה מודפסת של אושוויץ נותנת את מספרו שם, B-4954. כמעט בוודאות צבי. הרשימה תואמת את תאריך המשפחה, 23 בספטמבר 1923. קטלוג יד ושם ורישום הניצולים נותנים 23 באוקטובר 1923."], who: ["tzvi"], pl: ["auschwitz", "buchenwald"], ev: "probable", src: [USHMM_LIST, USHMM_SEARCH, JG_TRANSPORT, AR_BW_L, LIST_B] },
  { w: ["Feb–Apr 1945", "פברואר–אפריל 1945"], ti: ["Wounded, then the Nordhausen hospital", "פציעה, ואחריה בית החולים בנורדהאוזן"], d: ["He works in mines outside Buchenwald; an American air raid hits his train and wounds his left elbow; he is treated at Nordhausen with his friend Michael Bar. In the video (2:10:30 to 2:19:00) he says nothing of mines or of Michael Bar. He is in Buchenwald for a week or two and is then sent out on a transport; American planes attack the convoy and a bullet wounds his left hand (the transcript's words); he is taken to Dora-Nordhausen, where a Polish orderly is kind to him until he sees that Tzvi is Jewish, and then slaps him.", "הוא עובד במכרות מחוץ לבוכנוולד; הפצצה אמריקאית פוגעת ברכבת שלו ופוצעת את מרפקו השמאלי; הוא מטופל בנורדהאוזן עם חברו מיכאל בר. בסרטון (2:10:30 עד 2:19:00) הוא אינו מזכיר מכרות או את מיכאל בר. הוא בבוכנוולד שבוע או שבועיים ואז נשלח בטרנספורט; מטוסים אמריקאיים תוקפים את השיירה וכדור פוצע את ידו השמאלית (כך בתמלול); הוא מובל לדורה-נורדהאוזן, שם אח פולני מתנהג אליו יפה עד שהוא רואה שצבי יהודי, ואז סוטר לו."], who: ["tzvi"], pl: ["buchenwald", "nordhausen"], ev: "confirmed", src: [VIDEO, REG, MEM_EN, YT] },
  { w: ["28 Apr 1945", "28 באפריל 1945"], ti: ["Liberated at Dora-Nordhausen", "שחרור בדורה-נורדהאוזן"], d: ["By the US Army. A list of Polish Jews from Dora dated 6 June 1945 has not yet been searched for his name. In the video (2:19:00) he gives 28 April 1945, as his registration does. US sources date the liberation of the Dora camp and Nordhausen to 11 April 1945, so his hospital may have been elsewhere, or the date is a later one; open.", "בידי הצבא האמריקאי. רשימת יהודים פולנים מדורה מ־6 ביוני 1945 טרם נבדקה לגבי שמו. בסרטון (2:19:00) הוא נותן 28 באפריל 1945, כמו ברישום שלו. מקורות אמריקאיים מתארכים את שחרור מחנה דורה ונורדהאוזן ל־11 באפריל 1945, ולכן ייתכן שבית החולים שלו היה במקום אחר, או שהתאריך מאוחר יותר; פתוח."], who: ["tzvi"], pl: ["nordhausen"], ev: "confirmed", src: [REG, VIDEO, AROLSEN_DORA, YT, DORA_LIB] },
  { w: ["After liberation", "אחרי השחרור"], ti: ["Hersz Goldblum on two survivor lists", "Hersz Goldblum בשתי רשימות ניצולים"], d: ["Pinkas HaNitzolim I, p. 108: liberated at Camp Dora. Sharit haPlatah: Nordhausen, ID 1850, p. 99, line 141. Both give born 23 Sep 1923 in Lipno. Very likely Tzvi.", "פנקס הניצולים א', עמ' 108: שוחרר במחנה דורה. שארית הפליטה: נורדהאוזן, מס' 1850, עמ' 99, שורה 141. בשתיהן: יליד 23 בספטמבר 1923 בליפנו. כמעט בוודאות צבי."], who: ["tzvi"], pl: ["nordhausen"], ev: "probable", src: [JG_PN, JG_SP] },
  { w: ["1945", "1945"], ti: ["After liberation: a room in a hotel for freed prisoners", "אחרי השחרור: חדר במלון לאסירים משוחררים"], d: ["Tzvi says he did not return to Poland and avoided camps: he travelled on free trains to a town where freed prisoners were given a hotel, one room each, with three meals a day (from the Joint or the German authorities; he is not sure) (2:24:46 to 2:29:20). He does not name the town. The Goslar lists fit it (inference); the family's memory of a camp is still open.", "צבי אומר שלא חזר לפולין ונמנע ממחנות: נסע ברכבות בחינם לעיירה שבה ניתן לאסירים משוחררים מלון, חדר לכל אחד, עם שלוש ארוחות ביום (מהג׳וינט או מהשלטונות בגרמניה; הוא אינו בטוח) (2:24:46 עד 2:29:20). הוא אינו נוקב בשם העיירה. רשימות גוסלר מתאימות (הסקה); הזיכרון המשפחתי של מחנה עדיין פתוח."], who: ["tzvi"], pl: ["germany"], ev: "memoir", src: [YT] },
  { w: ["1945", "1945"], ti: ["A Rysza Goldblum at Bergen-Belsen", "Rysza גולדבלום בברגן-בלזן"], d: ["A 1945 Jewish Agency list. A weak, unconfirmed lead for Rachel; another Goldblum family is documented at that camp. Bergen-Belsen is also the probable camp on Rachel's 1949 IRO card, so this lead is worth re-checking, but it is still weak.", "רשימת הסוכנות היהודית מ־1945. כיוון חלש ולא מאומת לגבי רחל; במחנה מתועדת משפחת גולדבלום אחרת. ברגן-בלזן הוא גם המחנה הסביר שבכרטיס ה־IRO של רחל מ־1949, כך שכדאי לבדוק שוב את הכיוון הזה, אבל הוא עדיין חלש."], who: ["rachel"], pl: ["germany"], ev: "possible", src: [RYSZA] },
  { w: ["1946", "1946"], ti: ["A court notice concerning Ruchla Guterman", "הודעת בית משפט בעניין Ruchla Guterman"], d: ["Monitor Polski 143/5/1946, from the Sosnowiec District Court. Such notices were often death-declaration proceedings. Whether it concerns Rachel or her family is not known; the notice has not been read.", "Monitor Polski 143/5/1946, מטעם בית המשפט המחוזי בסוסנוביץ. הודעות כאלה עסקו לעתים קרובות בהליכי הכרזת מוות. לא ידוע אם היא נוגעת לרחל או למשפחתה; ההודעה עצמה טרם נקראה."], who: ["guterman"], pl: ["sosnowiec"], ev: "possible", src: [JRI_MON] },
  { w: ["1945–1946", "1945–1946"], ti: ["Tzvi and Rachel meet after the war", "צבי ורחל נפגשים אחרי המלחמה"], d: ["The family remembers that they met in a postwar refugee (DP) camp in Germany. Where exactly they met is still open. The records first show them together in Goslar in 1947, and link them to the Belsen camp (the Joint's Location Service card; the 1949 IRO card). In the video (2:24:46 to 2:29:44) Tzvi says he avoided camps and lived in a hotel for freed prisoners, one room each, in a town he does not name; he met his wife there, she was from Sosnowiec, and soon a daughter was born. He does not say where they met. Their civil marriage was later, on 26 March 1949 in Goslar.", "במשפחה זוכרים שנפגשו במחנה עקורים בגרמניה אחרי המלחמה. היכן בדיוק נפגשו עדיין פתוח. הרישומים מראים אותם יחד לראשונה בגוסלר ב־1947, וקושרים אותם למחנה בלזן (כרטיס שירות האיתור של הג'וינט; כרטיס ה־IRO מ־1949). בסרטון (2:24:46 עד 2:29:44) צבי אומר שנמנע ממחנות וגר במלון לאסירים משוחררים, חדר לכל אחד, בעיירה שאת שמה אינו נוקב; שם הכיר את אשתו, שהייתה מסוסנוביץ, ובקרוב נולדה בת. הוא אינו אומר היכן נפגשו. נישואיהם האזרחיים היו אחר כך, ב־26 במרץ 1949 בגוסלר."], who: ["tzvi", "rachel"], pl: ["germany"], ev: "family", src: [VIDEO, AR_AJDC, AR_DP_L, YT] },
  { w: ["15 Jul 1946", "15.7.1946"], ti: ["Rachela Guterman is registered in Goslar", "רחלה גוטרמן נרשמת בגוסלר"], d: ["The Jewish Committee in Goslar lists 'Guterman Rachela, 25.5.23, Sosnowicz', last residence before deportation Sosnowicz. It confirms her maiden name and prewar town, and puts her in Goslar by mid-1946. Two more Gutermans from Sosnowiec, Mania and Bala, follow her on the list; whether they were relatives is not known.", "הוועד היהודי בגוסלר רושם את 'Guterman Rachela, 25.5.23, Sosnowicz', מקום מגורים אחרון לפני הגירוש סוסנוביץ. זה מאשר את שם נעוריה ואת עירה לפני המלחמה, ומראה שהייתה בגוסלר עד אמצע 1946. אחריה ברשימה עוד שתי נשים ממשפחת גוטרמן מסוסנוביץ, מניה ובלה (Bala); לא ידוע אם היו קרובותיה."], who: ["rachel"], pl: ["germany"], ev: "confirmed", src: [AR_GOSW] },
  { w: ["13 Apr 1947", "13.4.1947"], ti: ["Bela (Bella-Malka) is born in Goslar", "בלה (בלה-מלכה) נולדת בגוסלר"], d: ["Tzvi and Rachel's first daughter. The Goslar list gives 'Goldblum Bella-Malka, 13.4.47, Goslar' (confirmed). The family remembers her birth in the DP camp. Her name matches Tzvi's mother, Bela Malka, so she was very probably named after her (probable).", "בתם הבכורה של צבי ורחל. ברשימת גוסלר: 'Goldblum Bella-Malka, 13.4.47, Goslar' (מאומת). במשפחה זוכרים שנולדה במחנה העקורים. שמה תואם את שם אמו של צבי, בלה מלכה, ולכן כמעט בוודאות נקראה על שמה (סביר)."], who: ["tzvi", "rachel"], pl: ["germany"], ev: "confirmed", src: [AR_GOS3] },
  { w: ["1947", "1947"], ti: ["The Goldblums are registered in Goslar", "משפחת גולדבלום רשומה בגוסלר"], d: ["Goslar, British zone, Lower Saxony. The list of registered Jews names Heniek Goldblum (Lipno), Rachela (Sosnowicz) and Bella-Malka; Rachela and the baby at Gundenstr. 1, Heniek at Mauerstr. 3 on the retyped page. On 9 Oct 1947 the Joint's Location Service at the Belsen camp recorded Rachela at Gundenstr. 1, Goslar. Records and family account agree on Goslar: Gidon confirms it is the town the family remembers.", "גוסלר, האזור הבריטי, סקסוניה התחתונה. ברשימת היהודים הרשומים: הניק גולדבלום (ליפנו), רחלה (סוסנוביץ) ובלה-מלכה; רחלה והתינוקת ב־Gundenstr. 1, הניק ב־Mauerstr. 3 בעמוד שהוקלד מחדש. ב־9 באוקטובר 1947 רשם שירות האיתור של הג'וינט במחנה בלזן את רחלה ב־Gundenstr. 1, גוסלר. הרישומים ועדות המשפחה מסכימים על גוסלר: גדעון מאשר שזו העיר שהמשפחה זוכרת."], who: ["tzvi", "rachel"], pl: ["germany"], ev: "confirmed", src: [AR_GOS1, AR_GOS3, AR_AJDC] },
  { w: ["26 Mar 1949", "26 במרץ 1949"], ti: ["Tzvi and Rachel marry in a civil ceremony in Goslar", "צבי ורחל נישאים בנישואים אזרחיים בגוסלר"], d: ["Civil marriage on 26 March 1949 in Goslar. The Stadtarchiv Goslar gave the date from the historical residents' card index (Historische Meldekartei), and the Standesamt Goslar located the marriage register entry, in written replies dated 11 December 2026. The certificate itself has not been seen. Their daughter Bela was born on 13 April 1947, before this civil marriage. Whether there was an earlier Jewish wedding, and its date, is not known.", "נישואים אזרחיים ב־26 במרץ 1949 בגוסלר. ארכיון העיר גוסלר מסר את התאריך מכרטסת התושבים ההיסטורית (Historische Meldekartei), ומשרד הרישום בגוסלר איתר את רישום הנישואים, בתשובות בכתב מ־11 בדצמבר 2026. התעודה עצמה לא נראתה. בתם בלה נולדה ב־13 באפריל 1947, לפני הנישואים האזרחיים האלה. לא ידוע אם הייתה חופה יהודית מוקדמת יותר, ומה היה תאריכה."], who: ["tzvi", "rachel"], pl: ["germany"], ev: "confirmed", src: [] },
  { w: ["Apr–Oct 1949", "אפריל–אוקטובר 1949"], ti: ["Rachela Goldblum registers with the IRO", "רחלה גולדבלום נרשמת ב־IRO"], d: ["An International Refugee Organization card: registered 22 Apr 1949, card dated 19 Oct 1949, at '45, DPACS, Holme' (the last word is partly uncertain). A housewife, born 25 May 1923 in Sosnowiec, listed as a family member of 'Goldblum, Henry[k]', very likely Henek, that is Tzvi. Found eligible for IRO protection, including resettlement.", "כרטיס של ארגון הפליטים הבין־לאומי (IRO): נרשמה ב־22 באפריל 1949, הכרטיס מתוארך 19 באוקטובר 1949, ב־'45, DPACS, Holme' (המילה האחרונה אינה ודאית). עקרת בית, ילידת 25 במאי 1923 בסוסנוביץ, רשומה כבת משפחה של 'Goldblum, Henry[k]', כמעט בוודאות הנק, כלומר צבי. נמצאה זכאית להגנת ה־IRO, כולל יישוב מחדש."], who: ["rachel", "tzvi"], pl: [], ev: "probable", src: [AR_DP_L] },
  { w: ["19 Aug 1949", "19 באוגוסט 1949"], ti: ["Aliyah to Israel", "עלייה לישראל"], d: ["Tzvi, Rachel and Bela arrive in Israel on the ship Anna Marie (Hebrew: אנה מרי) on 19 Aug 1949. The Israel immigrant lists (seen through MyHeritage) give 'Tzvi Goldblum', born 1923, previous residence Poland, with Rachel Goldblum, born 1923, and Bela Goldblum, born 1947, who 'immigrated with Tzvi Goldblum' (list published 1949, p. 115). This agrees with the video testimony summary (1949, with his wife and daughter) and with the family account. The list names Tzvi's mother as Hana, not Bela Malka (see where the sources differ). In the video (2:30:07) Tzvi says the elder daughter, Bela, was born in Germany and the family waited until the state existed; he gives no arrival date. Gidon confirms that Bela Malka is right and Hana is a list error.", "צבי, רחל ובלה מגיעים לישראל באונייה אנה מרי (Anna Marie) ב־19 באוגוסט 1949. רשימות העולים לישראל (שנצפו דרך MyHeritage) מציינות 'צבי גולדבלום', יליד 1923, מקום מגורים קודם פולין, עם רחל גולדבלום, ילידת 1923, ובלה גולדבלום, ילידת 1947, ש'עלתה עם צבי גולדבלום' (רשימה שפורסמה ב־1949, עמ' 115). זה מתאים לתקציר עדות הווידאו (1949, עם אשתו ובתו) ולעדות המשפחה. ברשימה שם אמו של צבי הוא חנה (Hana) ולא בלה מלכה (ראו היכן המקורות חלוקים). בסרטון (2:30:07) צבי אומר שהבת הבכורה, בלה, נולדה בגרמניה ושהמשפחה המתינה עד קום המדינה; הוא אינו נותן תאריך הגעה. גדעון מאשר שבלה מלכה נכון וחנה היא טעות ברשימה."], who: ["tzvi", "rachel"], pl: ["israel"], ev: "confirmed", src: [MH_IIL, VIDEO, YT] },
  { w: ["1949 onwards", "מ־1949 ואילך"], ti: ["Tzvi builds a new life: Pardesiya, Netanya, Bank Hapoalim", "צבי בונה חיים חדשים: פרדסיה, נתניה, בנק הפועלים"], d: ["In the video (2:30:07 to 2:37:23): a month's wait at Haifa, then the Beit Lid transit camp, Pardesiya and, after his first German compensation payment, a housing estate in Dora, Netanya. The Joint gives Tzvi the right to run a small grocery, first in Pardesiya and then in Netanya; he closes it, takes a bookkeeping course and joins Bank Hapoalim. He starts as a clerk and ends as head of the foreign-currency department. The second daughter, Avivit, is born in Israel (he names her in the transcript). In 2006 there are six grandchildren and three great-grandchildren.", "בסרטון (2:30:07 עד 2:37:23): המתנה של חודש בחיפה, אחר כך מחנה המעבר בית ליד, פרדסיה ואחרי הפיצויים הראשונים מגרמניה שיכון בדורה שבנתניה. הג׳וינט נותן לצבי זכות לנהל מכולת קטנה, תחילה בפרדסיה ואחר כך בנתניה; הוא סוגר אותה, לומד הנהלת חשבונות ומתקבל לבנק הפועלים. הוא מתחיל כפקיד ומסיים כמנהל מחלקת מט״ח. הבת השנייה, אביבית, נולדת בישראל (הוא מזכיר את שמה בתמלול). ב־2006 יש שישה נכדים ושלושה נינים."], who: ["tzvi"], pl: ["israel"], ev: "memoir", src: [YT] },
  { w: ["19 Aug 195?", "19.8.195?"], ti: ["Tzvi and Rachel file Pages of Testimony", "צבי ורחל ממלאים דפי עד"], d: ["Both sign on the same day: Tzvi for his father (whose page also lists Beniamin and Nikha) and for Dov, Shoshana and Yosef; Rachel for Kalman (whose page lists David and Karola) and Malka Guterman. The last digit of the year is unclear on every page. Both give the same home address.", "שניהם חותמים באותו יום: צבי לאביו (שבדף שלו רשומים גם בנימין וניחה) ולדב, שושנה ויוסף; רחל לקלמן (שבדף שלו רשומים דוד וקרולה) ולמלכה גוטרמן. הספרה האחרונה של השנה אינה ברורה בכל הדפים. שניהם מציינים אותה כתובת מגורים."], who: ["tzvi", "rachel"], pl: ["israel"], ev: "confirmed", src: [YOSEF, BOLEK, SHOSHANA, NIKHA, KALMAN, MALKA] },
  { w: ["1956", "1956"], ti: ["Avivit is born in Israel", "אביבית נולדת בישראל"], d: ["Tzvi and Rachel's second daughter, Gidon's mother (family account).", "בתם השנייה של צבי ורחל, אמו של גדעון (לפי המשפחה)."], who: ["tzvi", "rachel"], pl: ["israel"], ev: "family", src: [] },
  { w: ["1988", "1988"], ti: ["Tzvi's memoir is published", "זיכרונותיו של צבי מתפרסמים"], d: ["Chapters of Horror, in the Lipno memorial book. He has two daughters and six grandchildren.", "'פרקי אימה', בספר היזכור של ליפנו. יש לו שתי בנות ושישה נכדים."], who: ["tzvi"], pl: ["israel"], ev: "memoir", src: [MEM_EN, SL_TOC] },
  { w: ["22 Apr 1999", "22 באפריל 1999"], ti: ["Tzvi files new Pages of Testimony", "צבי ממלא דפי עד חדשים"], d: ["In Netanya, for his parents and for Rakhel, Yosef and Beniamin. These pages add that Rakhel, Yosef and Beniamin belonged to HaNoar HaTzioni and that Yosef was an accountant who died at 25.", "בנתניה, להוריו ולרחל, יוסף ובנימין. הדפים מוסיפים שרחל, יוסף ובנימין היו חברים בנוער הציוני ושיוסף היה רואה חשבון שמת בגיל 25."], who: ["tzvi", "goldblum"], pl: ["israel"], ev: "confirmed", src: [AHARON, BELA, RAKHEL, SURV2, BEN2] },
  { w: ["31 May 2006", "31 במאי 2006"], ti: ["Tzvi records his video testimony", "צבי מקליט את עדות הווידאו שלו"], d: ["In Hebrew, in Israel, for Yad Vashem (file 12952). The full recording, 2 hours 38 minutes, is on Yad Vashem's Hebrew YouTube channel (uploaded 31 Dec 2024). The interviewer was Ronit Wilder; the transcript was typed by Orly Ben Yona (Yad Vashem transcript, item 5730624). Tzvi is 82; he dies the following January.", "בעברית, בישראל, עבור יד ושם (תיק 12952). ההקלטה המלאה, שעתיים ו־38 דקות, נמצאת בערוץ היוטיוב העברי של יד ושם (הועלתה ב־31 בדצמבר 2024). המראיינת הייתה רונית וילדר; את התמלול הקלידה אורלי בן יונה (תמלול יד ושם, פריט 5730624). צבי בן 82; הוא נפטר בינואר שלאחר מכן."], who: ["tzvi"], pl: ["israel"], ev: "confirmed", src: [VIDEO, YV_TX, YT] },
  { w: ["12 or 13 Jan 2007", "12 או 13 בינואר 2007"], ti: ["Tzvi Goldblum dies in Israel", "צבי גולדבלום נפטר בישראל"], d: ["A BillionGraves record, seen through MyHeritage, gives 'Tzvi Goldblum', 1923 to 12 or 13 January 2007, buried in Netanya, Shikun Vatikim cemetery; parents Aharon and Bela. The name, birth year, parents' names and Netanya (where he filed his 1999 pages) fit. The record gives no birth town, and the gravestone itself has not been seen (probable).", "רישום ב־BillionGraves, שנצפה דרך MyHeritage, מציין 'צבי גולדבלום', 1923 עד 12 או 13 בינואר 2007, נקבר בנתניה, בית העלמין שיכון ותיקים; הוריו אהרון ובלה. השם, שנת הלידה, שמות ההורים ונתניה (שם מילא את דפי 1999) מתאימים. ברישום אין עיר לידה, ומצבת הקבר עצמה לא נראתה (סביר)."], who: ["tzvi"], pl: ["israel"], ev: "probable", src: [BILLION] },
];

type Fam = "goldblum" | "guterman" | "context";
type Kind = "pot" | "registration" | "testimony" | "book" | "list" | "history" | "search";
type St = "read" | "open" | "weak" | "not";
const KIND_L: Record<Kind, B> = { pot: ["Page of Testimony", "דף עד"], registration: ["Survivor registration", "רישום ניצולים"], testimony: ["Testimony", "עדות"], book: ["Memorial book", "ספר יזכור"], list: ["List or archive", "רשימה או ארכיון"], history: ["Town history", "תולדות העיר"], search: ["Database or search", "מאגר או חיפוש"] };
const ST_L: Record<St, { l: B; ev: Ev }> = { read: { l: ["Read", "נקרא"], ev: "confirmed" }, open: { l: ["To open", "לפתיחה"], ev: "pending" }, weak: { l: ["Weak lead", "כיוון חלש"], ev: "possible" }, not: { l: ["Not related", "לא קשור"], ev: "pending" } };
const FAM_L: Record<Fam, B> = { goldblum: ["Goldblum", "גולדבלום"], guterman: ["Guterman", "גוטרמן"], context: ["Context", "רקע"] };
const FAM_COL: Record<Fam, string> = { goldblum: C.goldblum, guterman: C.guterman, context: C.context };
const P = (id: string, n: B): Lk => pot(n, id);
type Rec = [Lk, Fam, Kind, St, B];
const RECS: Rec[] = [
  [REG, "goldblum", "registration", "read", ["Born 23/10/1923 Lipno; Piotrków, Chrzanów, Auschwitz, Birkenau, Buchenwald, Dora-Nordhausen; liberated 28/04/1945", "נולד 23/10/1923 בליפנו; פיוטרקוב, חז'נוב, אושוויץ, בירקנאו, בוכנוולד, דורה-נורדהאוזן; שוחרר 28/04/1945"]],
  [SURV1, "goldblum", "pot", "read", ["The scan is Rakhel's 1999 page, the same scan as 987794", "הסריקה היא הדף של רחל מ־1999, אותה סריקה כמו 987794"]],
  [SURV2, "goldblum", "pot", "read", ["The scan is Yosef's 1999 page: age 25, accountant, HaNoar HaTzioni", "הסריקה היא הדף של יוסף מ־1999: בן 25, רואה חשבון, הנוער הציוני"]],
  [VIDEO, "goldblum", "testimony", "read", ["Hebrew, 31 May 2006; the catalogue record and summary (the full recording is the YouTube link below)", "בעברית, 31 במאי 2006; רשומת הקטלוג והתקציר (ההקלטה המלאה היא הקישור ליוטיוב שלהלן)"]],
  [YV_TX, "goldblum", "testimony", "read", ["Yad Vashem's text transcript (45 pages), interviewer Ronit Wilder; read in full on 6 Dec 2026. The main text for the Video testimony section", "התמלול הכתוב של יד ושם (45 עמודים), מראיינת רונית וילדר; נקרא במלואו ב־6 בדצמבר 2026. הטקסט העיקרי לסעיף עדות הווידאו"]],
  [YT, "goldblum", "testimony", "read", ["Full recording, 2:38:23, read through its Hebrew auto-captions; timestamps in the Video testimony section", "ההקלטה המלאה, 2:38:23, נקראה דרך הכתוביות האוטומטיות בעברית; חותמות הזמן בסעיף עדות הווידאו"]],
  [AHARON, "goldblum", "pot", "read", ["Father; age 50; jewel trader; Treblinka 1942", "האב; בן 50; סוחר תכשיטים; טרבלינקה 1942"]],
  [ARON2, "goldblum", "pot", "read", ["Probably the father again; goldsmith; Piotrków Kujawski", "כנראה שוב האב; צורף; פיוטרקוב קויאבסקי"]],
  [BELA, "goldblum", "pot", "read", ["Mother; age 42; Treblinka 1942", "האם; בת 42; טרבלינקה 1942"]],
  [BOLEK, "goldblum", "pot", "read", ["Brother; b. 1921; Auschwitz 1942; item 803009", "אח; יליד 1921; אושוויץ 1942; פריט 803009"]],
  [SHOSHANA, "goldblum", "pot", "read", ["Sister; b. 1923; Auschwitz 1942", "אחות; ילידת 1923; אושוויץ 1942"]],
  [RAKHEL, "goldblum", "pot", "read", ["Sister; age 19; Treblinka 1942", "אחות; בת 19; טרבלינקה 1942"]],
  [YOSEF, "goldblum", "pot", "read", ["Brother; b. 1928; Auschwitz 1944; item 348720", "אח; יליד 1928; אושוויץ 1944; פריט 348720"]],
  [BEN1, "goldblum", "pot", "read", ["Brother; age 11; Treblinka 1942", "אח; בן 11; טרבלינקה 1942"]],
  [BEN2, "goldblum", "pot", "read", ["Second page; mother written 'Kela' Malka", "דף שני; האם רשומה כ'קלה' מלכה"]],
  [NIKHA, "goldblum", "pot", "read", ["Sister; age 6; Treblinka 1942; item 8914436", "אחות; בת 6; טרבלינקה 1942; פריט 8914436"]],
  [BELLA2, "goldblum", "pot", "read", ["Filed by Tzvi as Bella Goldblum; born 1890 Lipno; Auschwitz 1942; same parents as Bela Malka", "מילא צבי לבלה גולדבלום; ילידת 1890 בליפנו; אושוויץ 1942; אותם הורים כמו בלה מלכה"]],
  [P("16953506", ["Goldblum page", "דף גולדבלום"]), "goldblum", "pot", "open", ["Not yet opened", "טרם נפתח"]],
  [P("16953504", ["Goldblum page", "דף גולדבלום"]), "goldblum", "pot", "open", ["Not yet opened", "טרם נפתח"]],
  [P("16955093", ["Goldblum page", "דף גולדבלום"]), "goldblum", "pot", "open", ["Not yet opened", "טרם נפתח"]],
  [P("9510577", ["Moshe, Paula, Shmuel and one more Goldblum (9510577–80)", "משה, פאולה, שמואל ועוד אחד מבני גולדבלום (9510577–80)"]), "goldblum", "pot", "open", ["Probably another family; matches the Lipno necrology", "כנראה משפחה אחרת; תואם את רשימת הנספים של ליפנו"]],
  [P("12562280", ["Rypin list", "רשימת ריפין"]), "goldblum", "list", "not", ["Checked; not related", "נבדק; לא קשור"]],
  [MEM_EN, "goldblum", "book", "read", ["Tzvi's memoir, translated by Meir Livneh", "זיכרונותיו של צבי, בתרגום מאיר ליבנה"]],
  [MEM_HE, "goldblum", "book", "read", ["The Hebrew original", "המקור העברי"]],
  [ZCHOR, "goldblum", "book", "read", ["Hebrew", "עברית"]],
  [SL_TOC, "goldblum", "book", "read", ["JewishGen Yizkor Book Project", "פרויקט ספרי היזכור של JewishGen"]],
  [NECRO, "goldblum", "book", "read", ["Goldblum Mosheh, Paula, Shmuel, 'Family of' (relation unknown); also 'HERSHKOREN, Yizchak, Lipno' (possibly a relative of Bela, unverified); the contributor is not shown online", "גולדבלום משה, פאולה, שמואל, 'משפחת' (הקרבה לא ידועה); וגם 'HERSHKOREN, Yizchak, Lipno' (אולי קרוב של בלה, לא מאומת); שם התורם אינו מופיע ברשת"]],
  [NECRO_HE, "goldblum", "book", "read", ["zchor.org", "zchor.org"]],
  [BUSINESS, "goldblum", "book", "read", ["'Goldblum E.' watchmaker and 'Goldblum A.' furniture, both on Płocka St; no known link to the family", "'Goldblum E.' שען ו־'Goldblum A.' רהיטים, שניהם ברחוב פלוצקה; אין קשר ידוע למשפחה"]],
  [AR_BW_L, "goldblum", "list", "read", ["Prisoner 121133, Schlosser, b. 23.9.23 Lipno, admitted 26.1.45 from Auschwitz; signed by him", "אסיר 121133, מסגר, יליד 23.9.23 בליפנו, נקלט ב־26.1.45 מאושוויץ; חתום בידו"]],
  [LIST_B, "goldblum", "list", "read", ["B-4954 Goldblum Hersz, b. 23.09.1923 Lipno, evacuated 26.01.1945 to Buchenwald", "B-4954 Goldblum Hersz, יליד 23.09.1923 בליפנו, פונה ב־26.01.1945 לבוכנוולד"]],
  [AR_GOSW, "guterman", "list", "read", ["Guterman Rachela, 25.5.23 Sosnowicz, Goslar, 15.7.46; also Mania and Bala Guterman", "גוטרמן רחלה, 25.5.23 סוסנוביץ, גוסלר, 15.7.46; גם מניה ובלה (Bala) גוטרמן"]],
  [AR_GOS1, "goldblum", "list", "read", ["Heniek 23.9.25 Lipno and Rachela 25.5.23 Sosnowicz, Gundenstr., Goslar", "הניק 23.9.25 ליפנו ורחלה 25.5.23 סוסנוביץ, Gundenstr., גוסלר"]],
  [AR_GOS3, "goldblum", "list", "read", ["Heniek, Rachela and Bella-Malka (13.4.47 Goslar); key record for Bela", "הניק, רחלה ובלה-מלכה (13.4.47 גוסלר); הרישום המרכזי לבלה"]],
  [AR_AJDC, "guterman", "list", "read", ["Joint Location Service, Belsen camp, 9.10.47: Rachela Goldblum, Gundenstr. 1, Goslar", "שירות האיתור של הג'וינט, מחנה בלזן, 9.10.47: רחלה גולדבלום, Gundenstr. 1, גוסלר"]],
  [AR_INQ, "goldblum", "search", "open", ["Request Tzvi's full file T/D 430.203 (16 documents, 4 online)", "לבקש את התיק המלא של צבי T/D 430.203 (16 מסמכים, 4 ברשת)"]],
  [AR_INV, "guterman", "search", "read", ["DPACS 45 = Bergen-Belsen DP camp (AC 2512) and Glyn Hughes Hospital, Hohne; the inventory gives no years for the number", "DPACS 45 = מחנה העקורים ברגן-בלזן (AC 2512) ובית החולים גלין יוז, הונה; המפתח אינו מציין שנים"]],
  [DPACS_L, "context", "history", "read", ["Explains DPACS: Displaced Persons Assembly Centre Staff, numbered units of the British zone", "מסביר מהו DPACS: צוות מרכז קליטה לעקורים, יחידות ממוספרות באזור הבריטי"]],
  [USHMM_BB, "context", "history", "read", ["The British named the camp Hohne; survivors kept the name Bergen-Belsen", "הבריטים קראו למחנה הונה; הניצולים שמרו על השם ברגן-בלזן"]],
  [AR_BB, "guterman", "list", "open", ["Not yet searched for Goldblum (Rachela, Hersz/Henryk, Bela)", "טרם נבדק עבור גולדבלום (רחלה, Hersz/Henryk, בלה)"]],
  [ISA_OLIM, "goldblum", "search", "open", ["Family found 5 Dec 2026 through MyHeritage's index; the archive's own scan not yet opened", "המשפחה נמצאה ב־5 בדצמבר 2026 דרך המפתח של MyHeritage; הסריקה בארכיון עצמו טרם נפתחה"]],
  [ISA_1949, "goldblum", "list", "open", ["Scanned lists by month and ship; some 1949 lists give birth year, parents and Israeli address", "רשימות סרוקות לפי חודש ואונייה; חלק מרשימות 1949 כוללות שנת לידה, הורים וכתובת בישראל"]],
  [MH_IIL, "goldblum", "list", "read", ["Tzvi, Rachel and Bela Goldblum, arrived 19 Aug 1949, ship Anna Marie; mother listed as Hana (a list error, per the family)", "צבי, רחל ובלה גולדבלום, הגיעו 19.8.1949, האונייה אנה מרי; האם רשומה כחנה (טעות ברשימה, לפי המשפחה)"]],
  [BILLION, "goldblum", "search", "read", ["Tzvi Goldblum, 1923 to 12/13 Jan 2007, Netanya; parents Aharon and Bela", "צבי גולדבלום, 1923 עד 12/13.1.2007, נתניה; הוריו אהרון ובלה"]],
  [MH_OLIM, "goldblum", "search", "read", ["Free name index of the immigrant lists; searched 5 Dec 2026, family found", "מפתח שמות חינמי לרשימות העולים; נבדק ב־5 בדצמבר 2026, המשפחה נמצאה"]],
  [AR_DP_L, "guterman", "list", "read", ["Probably Rachel: b. 25.5.23 Sosnowiec; family head 'Goldblum, Henry[k]'; registered 22.4.49", "כנראה רחל: ילידת 25.5.23 בסוסנוביץ; ראש המשפחה 'Goldblum, Henry[k]'; נרשמה 22.4.49"]],
  [USHMM_LIST, "goldblum", "list", "read", ["'Goldblum, Hersz', b. 23 Sep 1923, Lipno", "'Goldblum, Hersz', יליד 23 בספטמבר 1923, ליפנו"]],
  [USHMM_SEARCH, "goldblum", "search", "read", ["Prisoner numbers now known from other records: B-4954 and 121133", "מספרי האסיר ידועים כעת מרישומים אחרים: B-4954 ו־121133"]],
  [JG_TRANSPORT, "goldblum", "search", "read", ["JewishGen copy of the list (JG0161): Hersz Goldblum, b. 23 Sep 1923 Lipno, transported 26 Jan 1945; found 5 Dec 2026", "העתק הרשימה ב־JewishGen (JG0161): Hersz Goldblum, יליד 23 בספטמבר 1923 בליפנו, הועבר ב־26 בינואר 1945; נמצא ב־5 בדצמבר 2026"]],
  [JG_PN, "goldblum", "list", "read", ["Probably Tzvi: b. 23 Sep 1923 Lipno; liberated at Camp Dora", "כנראה צבי: יליד 23 בספטמבר 1923 בליפנו; שוחרר במחנה דורה"]],
  [JG_SP, "goldblum", "list", "read", ["Probably Tzvi: b. 23 Sep 1923 Lipno; Nordhausen", "כנראה צבי: יליד 23 בספטמבר 1923 בליפנו; נורדהאוזן"]],
  [JRI_ARON, "goldblum", "list", "read", ["Probably Tzvi's father; index only, no parents shown; scan of akta 106 not yet ordered", "כנראה אביו של צבי; אינדקס בלבד, ללא הורים; סריקת אקט 106 טרם הוזמנה"]],
  [JG_VILNA, "goldblum", "list", "read", ["Relation unknown", "הקרבה לא ידועה"]],
  [JRI_LIPNO, "goldblum", "search", "read", ["Searched 5 Dec 2026: no Lipno vital records indexed for Goldblum or Hershkorn", "נבדק ב־5 בדצמבר 2026: אין רישומי אוכלוסין מליפנו באינדקס עבור גולדבלום או הרשקורן"]],
  [AROLSEN_DORA, "goldblum", "list", "open", ["Needs a browser", "דורש דפדפן"]],
  [WJC, "goldblum", "search", "open", ["Includes the Dora list", "כולל את רשימת דורה"]],
  [AR_CARDS, "goldblum", "list", "open", ["Rachela's IRO card found; Tzvi's own DP card not yet. Civil marriage 26 March 1949 in Goslar is known from archive replies; the certificate has not been seen", "כרטיס ה־IRO של רחלה נמצא; כרטיס העקור של צבי עדיין לא. הנישואים האזרחיים ב־26 במרץ 1949 בגוסלר ידועים מתשובות הארכיון; התעודה לא נראתה"]],
  [AR_FOLDER, "goldblum", "list", "open", ["Generic folder, not yet searched", "תיק כללי, טרם נבדק"]],
  [KALMAN, "guterman", "pot", "read", ["Rachel's father; filed by her", "אביה של רחל; היא מילאה את הדף"]],
  [DAVID, "guterman", "pot", "read", ["Age 17; her brother, listed on Kalman's page", "בן 17; אחיה, רשום בדף של קלמן"]],
  [KAROLA, "guterman", "pot", "read", ["Age 11; her sister, listed on Kalman's page", "בת 11; אחותה, רשומה בדף של קלמן"]],
  [MALKA, "guterman", "pot", "read", ["b. 1890 Chrzanów; Rachel's mother; maiden name unknown", "ילידת 1890 בחז'נוב; אמה של רחל; שם הנעורים לא ידוע"]],
  [RYSZA, "guterman", "list", "weak", ["Bergen-Belsen DP camp; weak match for Rachel", "מחנה העקורים ברגן-בלזן; התאמה חלשה לרחל"]],
  [RGUTMAN, "guterman", "pot", "open", ["A victim; check it is not confused with Rachel", "נספית; לבדוק שאין בלבול עם רחל"]],
  [FORT, "guterman", "testimony", "not", ["Not her: married Jack R. in April 1946", "לא היא: נישאה ל־Jack R. באפריל 1946"]],
  [BEDZIN, "guterman", "book", "not", ["A Rachel, daughter of Izak and Iga: not her", "רחל, בת איזק ואיגה: לא היא"]],
  [ZAG, "guterman", "book", "read", ["Gutman Lajele, Gutman Shlomo; no tie found", "Lajele גוטמן, שלמה גוטמן; לא נמצא קשר"]],
  [JRI_SEARCH, "guterman", "search", "read", ["Searched 5 Dec 2026: no Kalman, Malka, Rachel, David or Karola Guterman in the Sosnowiec indexes (1901–09 vital records, residents' books) or Chrzanów", "נבדק ב־5 בדצמבר 2026: אין קלמן, מלכה, רחל, דוד או קרולה גוטרמן באינדקסים של סוסנוביץ (רישומי אוכלוסין 1901–1909, ספרי תושבים) או של חז'נוב"]],
  [JRI_SOS, "guterman", "search", "read", ["Indexes cover only some years, so a gap does not rule the family out", "האינדקסים מכסים רק חלק מהשנים, ולכן היעדר רישום אינו שולל את המשפחה"]],
  [JRI_MON, "guterman", "list", "weak", ["Court notice, 1946; may or may not concern Rachel; not yet read", "הודעת בית משפט, 1946; אולי נוגעת לרחל ואולי לא; טרם נקראה"]],
  [LIPNO_VS, "context", "history", "read", ["About 3,000 Jews in Dec 1939; expelled 1–21 Dec 1939", "כ־3,000 יהודים בדצמבר 1939; גורשו ב־1–21 בדצמבר 1939"]],
  [LIPNO_PINKAS, "context", "history", "read", ["JewishGen", "JewishGen"]],
  [LIPNO_JVL, "context", "history", "read", ["Jewish Virtual Library", "Jewish Virtual Library"]],
  [JDC, "context", "list", "read", ["List of Jewish residents of Lipno", "רשימת התושבים היהודים של ליפנו"]],
  [PIO, "context", "history", "read", ["The first ghetto in occupied Poland", "הגטו הראשון בפולין הכבושה"]],
  [PIO_DEP, "context", "history", "read", ["14/15–21 Oct 1942; work block July 1943", "14/15–21 באוקטובר 1942; גוש העבודה ביולי 1943"]],
  [PIO_PLY, "context", "book", "read", ["Plywood factory Holzwerke Di-Fi, Bugaj", "מפעל הדיקט Holzwerke Di-Fi, בוגאי"]],
  [OSTR, "context", "history", "read", ["Also called Hermann Göring Werke; camp 1 Apr 1943–3 Aug 1944", "נקרא גם מפעלי הרמן גרינג; המחנה פעל 1 באפריל 1943 – 3 באוגוסט 1944"]],
  [SOS_VS, "context", "history", "read", ["28,893 Jews in 1938; 23,319 in Oct 1940", "28,893 יהודים ב־1938; 23,319 באוקטובר 1940"]],
  [SOS_GHETTO, "context", "history", "read", ["Liquidated 1–6 Aug 1943", "חוסל ב־1–6 באוגוסט 1943"]],
  [SOS_STADIUM, "context", "history", "read", ["Selection of 12 Aug 1942", "הסלקציה של 12 באוגוסט 1942"]],
  [SOS_PINKAS, "context", "history", "read", ["JewishGen", "JewishGen"]],
  [SOS_YIZKOR, "context", "book", "read", ["JewishGen translation", "תרגום JewishGen"]],
];

type Doc = { id: string; src: string; ratio: string; fam: Fam; who: string[]; kind: B; t: B; short: B; by: B; cap: B; href: string; lt: B; site: B };
const cat = (a: B, b: B): B => [a[0] + b[0], a[1] + b[1]];
const K_POT: B = ["Page of Testimony", "דף עד"];
const K_CAMP: B = ["Camp record", "רישום מחנה"];
const K_LIST: B = ["Printed list", "רשימה מודפסת"];
const K_IRO: B = ["Refugee card", "כרטיס פליט"];
const K_POST: B = ["Postwar record", "רישום אחרי המלחמה"];
const GOS_BY: B = ["Jewish community lists, Goslar, 1946–47 · Arolsen Archives", "רשימות הקהילה היהודית, גוסלר, 1946–47 · ארכיון ארולסן"];
const BY99: B = ["Filed by Tzvi Hirsh Goldblum · Netanya, 22 Apr 1999", "מילא: צבי הירש גולדבלום · נתניה, 22.4.1999"];
const BY56T: B = ["Filed by Tzvi Goldblum · 19 Aug 195? (last digit unclear)", "מילא: צבי גולדבלום · 19.8.195? (הספרה האחרונה אינה ברורה)"];
const BY56R: B = ["Filed by Rachel Goldblum · 19 Aug 195? (last digit unclear)", "מילאה: רחל גולדבלום · 19.8.195? (הספרה האחרונה אינה ברורה)"];
const HID99: B = [" The filer's street address and phone number are covered on this copy.", " כתובת הרחוב ומספר הטלפון של הממלא מכוסים בעותק זה."];
const HID56: B = [" The filer's street address is covered on this copy.", " כתובת הרחוב של הממלא מכוסה בעותק זה."];
const POT_SRC: Record<string, string> = {
  "pot-aharon-1999": "asset:pot-aharon-1999.jpg", "pot-bela-1999": "asset:pot-bela-1999.jpg", "pot-rakhel-1999": "asset:pot-rakhel-1999.jpg", "pot-yosef-1999": "asset:pot-yosef-1999.jpg", "pot-beniamin-1999": "asset:pot-beniamin-1999.jpg",
  "pot-yosef-1956": "asset:pot-yosef-1956.jpg", "pot-dov-1956": "asset:pot-dov-1956.jpg", "pot-shoshana-1956": "asset:pot-shoshana-1956.jpg", "pot-aron-1956": "asset:pot-aron-1956.jpg", "pot-malka-1956": "asset:pot-malka-1956.jpg", "pot-kalman-1956": "asset:pot-kalman-1956.jpg",
};
const potDoc = (id: string, yv: string, fam: Fam, who: string[], t: B, short: B, by: B, cap: B, also?: string): Doc => {
  const y99 = id.endsWith("1999");
  return { id, src: POT_SRC[id] || "", ratio: y99 ? "2484/3497" : "2480/3507", fam, who, kind: K_POT, t, short, by, cap: cat(cap, y99 ? HID99 : HID56), href: YV(yv), lt: ["Yad Vashem record " + yv + (also ? ", also shown under " + also : ""), "רישום ביד ושם " + yv + (also ? ", מוצג גם תחת " + also : "")], site: SITE.yvN };
};
const BW_LT: B = ["Buchenwald file of Hersz Goldblum in the Arolsen Archives", "תיק בוכנוולד של Hersz Goldblum בארכיון ארולסן"];
const BW_BY: B = ["KL Buchenwald camp records, 1945 · Arolsen Archives", "רישומי מחנה בוכנוולד, 1945 · ארכיון ארולסן"];
const DP_LT: B = ["Rachela Goldblum's IRO card in the Arolsen Archives", "כרטיס ה־IRO של רחלה גולדבלום בארכיון ארולסן"];
const DP_BY: B = ["International Refugee Organization, 1949 · Arolsen Archives", "ארגון הפליטים הבין־לאומי (IRO), 1949 · ארכיון ארולסן"];
const DOCS: Doc[] = [
  { id: "bw-envelope", src: "asset:bw-envelope.jpg", ratio: "1320/944", fam: "goldblum", who: ["tzvi"], kind: K_CAMP, t: ["Buchenwald prisoner file cover: Hersz Goldblum, no. 121133", "עטיפת תיק האסיר בבוכנוולד: Hersz Goldblum, מס' 121133"], short: ["Buchenwald file, 1945", "תיק בוכנוולד, 1945"], by: BW_BY, cap: ["'KL Buchenwald (Männer)', T/D no. 430203: 'GOLDBLUM, Hersz', 23.9.1923, Lipno, prisoner no. 121133. Contents: property card 1, mail-control card 1, work card 1; 3 documents. (The work card, which adds only 'Schlosser' and an illegible work detail, is shown with this file.) Probably Tzvi: the name, birth date and town match the 1945 transport list.", "'KL Buchenwald (Männer)', T/D מס' 430203: 'GOLDBLUM, Hersz', 23.9.1923, ליפנו, אסיר מס' 121133. תוכן: כרטיס חפצים 1, כרטיס פיקוח דואר 1, כרטיס עבודה 1; 3 מסמכים. (כרטיס העבודה, שמוסיף רק 'Schlosser' ופלוגת עבודה לא קריאה, מוצג עם תיק זה.) כנראה צבי: השם, תאריך הלידה והעיר תואמים את רשימת המשלוח מ־1945."], href: AR_BW_URL, lt: BW_LT, site: SITE.arolsen },
  { id: "bw-property", src: "asset:bw-property.jpg", ratio: "1220/824", fam: "goldblum", who: ["tzvi"], kind: K_CAMP, t: ["Buchenwald property card, signed by Hersz Goldblum", "כרטיס החפצים בבוכנוולד, חתום בידי Hersz Goldblum"], short: ["Property card, signed", "כרטיס חפצים, חתום"], by: BW_BY, cap: ["'P. Jude' (Polish Jew) Hersz Goldblum, prisoner no. 121133, occupation 'Schlosser' (locksmith or fitter), born 23.9.23 in Lipno. 'Eingel. am 26.1.45 … KL Auschwitz': admitted on 26.1.45 from Auschwitz. Stamped 'keine Effekten übersandt' (no belongings sent with him). 'Abgabe bestätigt' (hand-over confirmed), signed 'Goldblum Hersz'. Pencilled 'B4954', his Auschwitz number.", "'P. Jude' (יהודי פולני) Hersz Goldblum, אסיר מס' 121133, מקצוע 'Schlosser' (מסגר), יליד 23.9.23 בליפנו. 'Eingel. am 26.1.45 … KL Auschwitz': נקלט ב־26.1.45 מאושוויץ. חותמת 'keine Effekten übersandt' (לא נשלחו חפצים). 'Abgabe bestätigt' (המסירה אושרה), חתום 'Goldblum Hersz'. בעיפרון 'B4954', מספרו באושוויץ."], href: AR_BW_URL, lt: BW_LT, site: SITE.arolsen },

  { id: "list-auschwitz-b4954", src: "asset:list-auschwitz-b4954.jpg", ratio: "1877/2715", fam: "goldblum", who: ["tzvi"], kind: K_LIST, t: ["Printed list of Auschwitz prisoners, page 400", "רשימה מודפסת של אסירי אושוויץ, עמוד 400"], short: ["Auschwitz list, B-4954", "רשימת אושוויץ, B-4954"], by: ["A printed book; its title is not on the scan · Yad Vashem", "ספר מודפס; שמו אינו מופיע בסריקה · יד ושם"], cap: ["Entry: 'B-4954 Goldblum Hersz ur. 23.09.1923, Lipno, ewakuowany 26.01.1945, Buchenwald' (Polish: born 23.09.1923, Lipno, evacuated 26.01.1945, Buchenwald). Many neighbouring entries are men from Ostrowiec, which fits Tzvi's path. This is the scan Yad Vashem shows on record 13334233, which this site cites as his survivor registration.", "הרישום: 'B-4954 Goldblum Hersz ur. 23.09.1923, Lipno, ewakuowany 26.01.1945, Buchenwald' (בפולנית: יליד 23.09.1923, ליפנו, פונה 26.01.1945, בוכנוולד). רבים מהרשומים הסמוכים הם גברים מאוסטרובייץ, וזה תואם את דרכו של צבי. זו הסריקה שיד ושם מציג ברישום 13334233, שהאתר מצטט כרישום הניצולים שלו."], href: YV("13334233"), lt: ["Yad Vashem record 13334233", "רישום ביד ושם 13334233"], site: SITE.yvN },
  { id: "goslar-p3", src: "asset:goslar-list-p3.jpg", ratio: "1224/1600", fam: "guterman", who: ["rachel", "tzvi", "belad"], kind: K_POST, t: ["Goslar list of registered Jews, page 3: Heniek, Rachela and Bella-Malka Goldblum", "רשימת היהודים הרשומים בגוסלר, עמוד 3: הניק, רחלה ובלה-מלכה גולדבלום"], short: ["Goslar list, 1947: the three of them", "רשימת גוסלר, 1947: שלושתם"], by: GOS_BY, cap: ["'50. Goldblum Heniek 23.9.25 Lipno, Goslar, Mauerstr. 3'; '51. Goldblum Rachela 25.5.23 Sosnowicz, Gundenstr. 1'; '52. Goldblum Bella-Malka 13.4.47 Goslar, Gundenstr. 1'. The page is not dated; it must be from after Bela's birth in April 1947. Henek's birth year is typed 25, where every other record gives 1923. Further down the same page: '62. Guterman Mania 8.8.20 Wien' and '63. Guterman Bala 8.12.25 Sosnowicz', both at Breitestr. 46.", "'50. Goldblum Heniek 23.9.25 Lipno, Goslar, Mauerstr. 3'; '51. Goldblum Rachela 25.5.23 Sosnowicz, Gundenstr. 1'; '52. Goldblum Bella-Malka 13.4.47 Goslar, Gundenstr. 1'. הדף אינו מתוארך; הוא מאוחר ללידתה של בלה באפריל 1947. שנת הלידה של הנק מוקלדת 25, בעוד שכל שאר הרישומים נותנים 1923. בהמשך אותו עמוד: '62. Guterman Mania 8.8.20 Wien' ו־'63. Guterman Bala 8.12.25 Sosnowicz', שתיהן ב־Breitestr. 46."], href: AR_GOS3.href, lt: ["Arolsen record 78798666", "רישום בארולסן 78798666"], site: SITE.arolsen },
  { id: "ajdc-card", src: "asset:ajdc-belsen-card.jpg", ratio: "896/640", fam: "guterman", who: ["rachel"], kind: K_POST, t: ["AJDC Location Service card, Belsen camp: Rachela Goldblum, 9 Oct 1947", "כרטיס שירות האיתור של הג'וינט, מחנה בלזן: רחלה גולדבלום, 9.10.1947"], short: ["Joint card, Belsen, 1947", "כרטיס הג'וינט, בלזן, 1947"], by: ["American Joint Distribution Committee, Location Service, Belsen camp · Arolsen Archives", "הג'וינט, שירות האיתור, מחנה בלזן · ארכיון ארולסן"], cap: ["'Hanover R.' / 'American Joint Distribution Committee, Location Service Belsen-Camp', dated 9.10.47. Surname GOLDBLUM, first name Rachela, born 25.5.23, birthplace Sosnowicz, nationality Polish, present address Gundenstr. 1, Goslar. The parents' names and the address before deportation are left blank. The Belsen camp was the hub for Jewish DPs in the British zone, which fits the reading of 'Holme' as Hohne.", "'Hanover R.' / 'American Joint Distribution Committee, Location Service Belsen-Camp', מתוארך 9.10.47. שם משפחה GOLDBLUM, שם פרטי רחלה, ילידת 25.5.23, מקום לידה סוסנוביץ, נתינות פולנית, כתובת נוכחית Gundenstr. 1, גוסלר. שמות ההורים והכתובת לפני הגירוש ריקים. מחנה בלזן היה המרכז של העקורים היהודים באזור הבריטי, וזה תואם את הקריאה של 'Holme' כ־Hohne."], href: AR_AJDC.href, lt: ["Arolsen document 67190695", "מסמך בארולסן 67190695"], site: SITE.arolsen },
  // The Goslar women's list and the Buchenwald work card are separate scans.
  { id: "goslar-women", src: "asset:goslar-women.jpg", ratio: "1784/1264", fam: "guterman", who: ["rachel"], kind: K_POST, t: ["Jewish Committee in Goslar, registered Jews (women), 15 Jul 1946: Rachela Guterman", "הוועד היהודי בגוסלר, יהודים רשומים (נשים), 15.7.1946: רחלה גוטרמן"], short: ["Goslar committee list, 1946", "רשימת הוועד בגוסלר, 1946"], by: GOS_BY, cap: ["'Liste der registrierten Juden des Jüdischen Komitees in Goslar', women, dated 'Goslar, den 15.7.46' (the last digit is faint but reads as 6). Entry: 'Guterman Rachela 25.5.23 Sosnowicz', last residence before deportation Sosnowicz, occupation 'ohne' (none). This confirms her maiden name and prewar town. Below her are Guterman Mania (Sosnowicz, born 8.1.20?) and Guterman Bala (Sosnowicz, born ?.2.25); the dates are hard to read. Listed under her maiden name in July 1946; that alone does not show whether she had married yet.", "'Liste der registrierten Juden des Jüdischen Komitees in Goslar', נשים, מתוארך 'Goslar, den 15.7.46' (הספרה האחרונה דהויה אך נקראת 6). הרישום: 'Guterman Rachela 25.5.23 Sosnowicz', מקום מגורים אחרון לפני הגירוש סוסנוביץ, מקצוע 'ohne' (ללא). זה מאשר את שם נעוריה ואת עירה לפני המלחמה. מתחתיה Guterman Mania (סוסנוביץ, ילידת 8.1.20?) ו־Guterman Bala (סוסנוביץ, ילידת ?.2.25); התאריכים קשים לקריאה. ביולי 1946 נרשמה בשם נעוריה; זה לבדו אינו מראה אם כבר נישאה."], href: AR_GOSW.href, lt: ["Arolsen record 78798734", "רישום בארולסן 78798734"], site: SITE.arolsen },
  { id: "dp-rachela-front", src: "asset:dp-rachela-front.jpg", ratio: "1224/768", fam: "guterman", who: ["rachel"], kind: K_IRO, t: ["IRO statistical card of Rachela Goldblum (front)", "הכרטיס הסטטיסטי של IRO על שם רחלה גולדבלום (חזית)"], short: ["IRO card, 1949 (front)", "כרטיס IRO, 1949 (חזית)"], by: DP_BY, cap: ["Card no. 306844: 'GOLDBLUM Rachela', female; a family member, family head 'Goldblum, Henry' (the ending is a flourish, possibly 'Henryk'); Polish Jew; Poland; Jewish; born '25.5.23 Sosnowice/Poland'; place '45, DPACS, Holme' (the last word is partly uncertain); date of origin 19.X.49. IRO stamp: within the mandate of I.R.O., eligible for legal and political protection including repatriation and resettlement. The officer's signature and the handwritten date by the stamp are not legible. Probably Rachel: the name, town and age fit, and Henryk is the formal name behind Henek.", "כרטיס מס' 306844: 'GOLDBLUM Rachela', אישה; בת משפחה, ראש המשפחה 'Goldblum, Henry' (הסיום הוא סלסול, אולי 'Henryk'); יהודייה פולנייה; פולין; יהודייה; ילידת '25.5.23 Sosnowice/Poland'; מקום '45, DPACS, Holme' (המילה האחרונה אינה ודאית); תאריך הכרטיס 19.X.49. חותמת IRO: בתחום המנדט של IRO, זכאית להגנה משפטית ומדינית כולל החזרה ויישוב מחדש. חתימת הפקיד והתאריך שליד החותמת אינם קריאים. כנראה רחל: השם, העיר והגיל תואמים, והנריק הוא השם הרשמי שמאחורי הנק."], href: AR_DP_URL, lt: DP_LT, site: SITE.arolsen },
  { id: "dp-rachela-back", src: "asset:dp-rachela-back.jpg", ratio: "1208/776", fam: "guterman", who: ["rachel"], kind: K_IRO, t: ["IRO statistical card of Rachela Goldblum (back)", "הכרטיס הסטטיסטי של IRO על שם רחלה גולדבלום (גב)"], short: ["IRO card, 1949 (back)", "כרטיס IRO, 1949 (גב)"], by: DP_BY, cap: ["Occupation: housewife. Registered on form CM/1 on 22.4.49. Stamped 'Sent to file No. T,391459 on Dec 10 1954'. The card does not list parents, a marriage, camps or an emigration destination.", "מקצוע: עקרת בית. נרשמה בטופס CM/1 ב־22.4.49. חותמת 'Sent to file No. T,391459 on Dec 10 1954'. בכרטיס אין הורים, נישואים, מחנות או יעד הגירה."], href: AR_DP_URL, lt: DP_LT, site: SITE.arolsen },
  potDoc("pot-aharon-1999", "980847", "goldblum", ["aharon"], ["Page of Testimony for Aharon Eliahu Goldblum, 1999", "דף עד לאהרן אליהו גולדבלום, 1999"], ["Aharon Eliahu, 1999", "אהרן אליהו, 1999"], BY99, ["Tzvi's father, age 50, a jewel trader, born in Piotrków Trybunalski, with six children. His wife's maiden name is written 'הירש קורן' (Hirsh Koren), a spelling of Hershkorn. Murdered at Treblinka, 1942.", "אביו של צבי, בן 50, סוחר תכשיטים, יליד פיוטרקוב טריבונלסקי, אב לשישה ילדים. שם הנעורים של אשתו כתוב 'הירש קורן', כתיב של הרשקורן. נרצח בטרבלינקה, 1942."]),
  potDoc("pot-bela-1999", "987797", "goldblum", ["bela"], ["Page of Testimony for Bela Malka Goldblum, 1999", "דף עד לבלה מלכה גולדבלום, 1999"], ["Bela Malka, 1999", "בלה מלכה, 1999"], BY99, ["Tzvi's mother, née Hershkorn, age 42. Murdered at Treblinka, 1942. On this page Tzvi circled 'camp/ghetto' to describe his own war.", "אמו של צבי, לבית הרשקורן, בת 42. נרצחה בטרבלינקה, 1942. בדף זה הקיף צבי את 'מחנה/גטו' כתיאור של קורותיו שלו במלחמה."]),
  potDoc("pot-rakhel-1999", "987794", "goldblum", ["rakhel"], ["Page of Testimony for Rakhel Goldblum, 1999", "דף עד לרחל גולדבלום, 1999"], ["Rakhel, 1999", "רחל, 1999"], BY99, ["Tzvi's sister, age 19, single, a pupil, a member of HaNoar HaTzioni. Murdered at Treblinka, 1942.", "אחותו של צבי, בת 19, רווקה, תלמידה, חברה בנוער הציוני. נרצחה בטרבלינקה, 1942."], "16953503"),
  potDoc("pot-yosef-1999", "16955098", "goldblum", ["yosef"], ["Page of Testimony for Yosef Goldblum, 1999", "דף עד ליוסף גולדבלום, 1999"], ["Yosef, 1999", "יוסף, 1999"], BY99, ["Tzvi's brother, age 25 at death, an accountant (רואה חשבון), single, a member of HaNoar HaTzioni. Murdered at Auschwitz; the year is written over and hard to read. This age makes him older than Tzvi, unlike the 1950s page.", "אחיו של צבי, בן 25 במותו, רואה חשבון, רווק, חבר בנוער הציוני. נרצח באושוויץ; השנה כתובה מעל מחיקה וקשה לקריאה. לפי הגיל הזה היה מבוגר מצבי, בניגוד לדף משנות ה־50."]),
  potDoc("pot-beniamin-1999", "993800", "goldblum", ["beniamin"], ["Page of Testimony for Beniamin Goldblum, 1999", "דף עד לבנימין גולדבלום, 1999"], ["Beniamin, 1999", "בנימין, 1999"], BY99, ["Tzvi's younger brother, age 11, a pupil, a member of HaNoar HaTzioni. Murdered at Treblinka, 1942.", "אחיו הצעיר של צבי, בן 11, תלמיד, חבר בנוער הציוני. נרצח בטרבלינקה, 1942."]),
  potDoc("pot-aron-1956", "14887324", "goldblum", ["aharon", "beniamin", "nikha"], ["Page of Testimony for Aron Goldblum, with Beniamin and Nikha, 1950s", "דף עד לאהרן גולדבלום, עם בנימין וניחה, שנות ה־50"], ["Aron, Beniamin, Nikha, 1950s", "אהרן, בנימין, ניחה, שנות ה־50"], BY56T, ["A page for Tzvi's father that also lists two children under 18, 'Beniamin 11' and 'Nikha 6'. Yad Vashem made the children's records from it (Nikha 14887324, Beniamin 8914435). The place of death is hard to read.", "דף לאביו של צבי שבו רשומים גם שני ילדים מתחת לגיל 18, 'בנימין 11' ו'ניחה 6'. יד ושם יצרה ממנו את הרישומים של הילדים (ניחה 14887324, בנימין 8914435). מקום המוות קשה לקריאה."], "8914435"),
  potDoc("pot-dov-1956", "14805638", "goldblum", ["bolek"], ["Page of Testimony for Dov David (Bolek) Goldblum, 1950s", "דף עד לדב דוד (בולק) גולדבלום, שנות ה־50"], ["Dov David (Bolek), 1950s", "דב דוד (בולק), שנות ה־50"], BY56T, ["Tzvi's brother, born 1921 in Lipno; Auschwitz, 1942. Tzvi signs as his brother. The occupation is hard to read.", "אחיו של צבי, יליד 1921 בליפנו; אושוויץ, 1942. צבי חותם כאחיו. המקצוע קשה לקריאה."]),
  potDoc("pot-shoshana-1956", "1022533", "goldblum", ["shoshana"], ["Page of Testimony for Shoshana Goldblum, 1950s", "דף עד לשושנה גולדבלום, שנות ה־50"], ["Shoshana, 1950s", "שושנה, שנות ה־50"], BY56T, ["Tzvi's sister, born 1923 in Lipno; Auschwitz, 1942.", "אחותו של צבי, ילידת 1923 בליפנו; אושוויץ, 1942."]),
  potDoc("pot-yosef-1956", "13765527", "goldblum", ["yosef"], ["Page of Testimony for Yosef Goldblum, 1950s", "דף עד ליוסף גולדבלום, שנות ה־50"], ["Yosef, 1950s", "יוסף, שנות ה־50"], BY56T, ["Tzvi's brother, born in Lipno, a student; Auschwitz, 1944. The birth year is written over; Yad Vashem reads it as 1928.", "אחיו של צבי, יליד ליפנו, תלמיד; אושוויץ, 1944. שנת הלידה כתובה מעל מחיקה; יד ושם קורא אותה 1928."]),
  potDoc("pot-kalman-1956", "490411", "guterman", ["kalman", "david", "karola"], ["Page of Testimony for Kalman Guterman, with David and Karola, 1950s", "דף עד לקלמן גוטרמן, עם דוד וקרולה, שנות ה־50"], ["Kalman, David, Karola, 1950s", "קלמן, דוד, קרולה, שנות ה־50"], BY56R, ["Rachel's father, born 1887 in Sosnowiec, a shoe merchant, parents Yosef 'Khersh' and Sara; Auschwitz, 1941. Rachel signs as his daughter. Children under 18 who perished: 'Karola 11' and 'David 17'; Yad Vashem made their records from this page (8770613, 8770614). The line for the wife's name is blank.", "אביה של רחל, יליד 1887 בסוסנוביץ, סוחר נעליים, הוריו יוסף (Khersh) ושרה; אושוויץ, 1941. רחל חותמת כבתו. ילדים מתחת לגיל 18 שנספו: 'קרולה 11' ו'דוד 17'; יד ושם יצרה את הרישומים שלהם מדף זה (8770613, 8770614). השורה לשם האישה ריקה."], "8770613, 8770614"),
  potDoc("pot-malka-1956", "1997012", "guterman", ["malka"], ["Page of Testimony for Malka Guterman, 1950s", "דף עד למלכה גוטרמן, שנות ה־50"], ["Malka, 1950s", "מלכה, שנות ה־50"], BY56R, ["Malka (Malca) Guterman, born 1890 in Chrzanów; died at Auschwitz, 1944. Rachel filed the page. The handwritten relationship line is read as 'אמא' (mother). Her maiden name is blank.", "מלכה (Malca) גוטרמן, ילידת 1890 בחז'נוב; מתה באושוויץ, 1944. רחל מילאה את הדף. שורת הקרבה בכתב יד נקראת 'אמא'. שם הנעורים ריק."]),

  { id: "bw-mail", src: "asset:bw-mail.jpg", ratio: "896/568", fam: "goldblum", who: ["tzvi"], kind: K_CAMP, t: ["Buchenwald mail-control card: Hersz Goldblum, no. 121133", "כרטיס פיקוח הדואר בבוכנוולד: Hersz Goldblum, מס' 121133"], short: ["Mail-control card", "כרטיס פיקוח דואר"], by: BW_BY, cap: ["Postkontroll-Karte for prisoner no. 121133, 'Pole Jude' Goldblum Hersz, born 23.9.23 in Lipno, occupation 'Schlosser', admitted 26.1.45 from Auschwitz. The incoming-mail and outgoing-mail grids are blank. The file cover counts this card ('Postkontr.-Karte'). The earlier page left it out for lack of room.", "Postkontroll-Karte לאסיר מס' 121133, 'Pole Jude' Goldblum Hersz, יליד 23.9.23 בליפנו, מקצוע 'Schlosser', נקלט ב־26.1.45 מאושוויץ. טבלאות הדואר הנכנס והיוצא ריקות. עטיפת התיק מונה כרטיס זה ('Postkontr.-Karte'). הדף הקודם השמיט אותו מחוסר מקום."], href: AR_BW_URL, lt: BW_LT, site: SITE.arolsen },
  { id: "bw-work", src: "asset:bw-work.jpg", ratio: "464/568", fam: "goldblum", who: ["tzvi"], kind: K_CAMP, t: ["Buchenwald work card: Hersz Goldblum, no. 121133", "כרטיס העבודה בבוכנוולד: Hersz Goldblum, מס' 121133"], short: ["Work card", "כרטיס עבודה"], by: BW_BY, cap: ["Arbeitskarte for prisoner no. 121133, marked 'Pol. Jude', name Goldblum Hersz, occupation 'Schlosser'. A short work-detail line is hard to read and is not transcribed. The file cover counts this card. The earlier page left it out for lack of room; it adds only 'Schlosser' and an illegible work detail.", "Arbeitskarte לאסיר מס' 121133, מסומן 'Pol. Jude', שם Goldblum Hersz, מקצוע 'Schlosser'. שורת פלוגת העבודה קצרה וקשה לקריאה ואינה מתועתקת. עטיפת התיק מונה כרטיס זה. הדף הקודם השמיט אותו מחוסר מקום; הוא מוסיף רק 'Schlosser' ופלוגת עבודה לא קריאה."], href: AR_BW_URL, lt: BW_LT, site: SITE.arolsen },
  { id: "goslar-p1", src: "asset:goslar-list-p1.jpg", ratio: "1328/1776", fam: "guterman", who: ["rachel", "tzvi"], kind: K_POST, t: ["Goslar list of registered Jews, page 1: Heniek and Rachela Goldblum", "רשימת היהודים הרשומים בגוסלר, עמוד 1: הניק ורחלה גולדבלום"], short: ["Goslar list, page 1", "רשימת גוסלר, עמוד 1"], by: GOS_BY, cap: ["'Liste aller z.Zt. bei uns registrierten Juden', Goslar, page 1. Nos. 47–48 are Heniek and Rachela Goldblum, as Arolsen record 78798669 describes. The reverse of the sheet is shown separately.", "'Liste aller z.Zt. bei uns registrierten Juden', גוסלר, עמוד 1. מס' 47–48 הם הניק ורחלה גולדבלום, כפי שמתאר רישום ארולסן 78798669. גב הגיליון מוצג בנפרד."], href: AR_GOS1.href, lt: ["Arolsen record 78798669", "רישום בארולסן 78798669"], site: SITE.arolsen },
  { id: "goslar-p1-back", src: "asset:goslar-list-p1-back.jpg", ratio: "1320/1784", fam: "guterman", who: ["rachel", "tzvi"], kind: K_POST, t: ["Reverse of the Goslar list, page 1", "גב רשימת גוסלר, עמוד 1"], short: ["Goslar list, page 1, reverse", "רשימת גוסלר, עמוד 1, גב"], by: GOS_BY, cap: ["The reverse of the Goslar registered-Jews list whose front lists Heniek and Rachela as nos. 47–48. Stamps include 'I.T.S. CARD' dated 31 May 1950, 'CHECKED' dated 31 May 1950, and '25 JAN 1950'. The typed list shows through from the front.", "הגב של רשימת היהודים הרשומים בגוסלר, שבחזיתה הניק ורחלה במס' 47–48. בחותמות: 'I.T.S. CARD' מתאריך 31 במאי 1950, 'CHECKED' מתאריך 31 במאי 1950, ו־'25 JAN 1950'. הרשימה המוקלדת נראית מבעד לחזית."], href: AR_GOS1.href, lt: ["Arolsen record 78798669", "רישום בארולסן 78798669"], site: SITE.arolsen },
  { id: "goslar-p3-back", src: "asset:goslar-list-p3-back.jpg", ratio: "1224/1608", fam: "guterman", who: ["rachel", "tzvi", "belad"], kind: K_POST, t: ["Reverse of the Goslar list, page 3", "גב רשימת גוסלר, עמוד 3"], short: ["Goslar list, page 3, reverse", "רשימת גוסלר, עמוד 3, גב"], by: GOS_BY, cap: ["The reverse of the retyped Goslar list whose front lists Heniek, Rachela and Bella-Malka (nos. 50–52). The same 1950 ITS stamps appear. The typed list shows through from the front.", "הגב של רשימת גוסלר שהוקלדה מחדש, שבחזיתה הניק, רחלה ובלה-מלכה (מס' 50–52). אותן חותמות ITS מ־1950. הרשימה המוקלדת נראית מבעד לחזית."], href: AR_GOS3.href, lt: ["Arolsen record 78798666", "רישום בארולסן 78798666"], site: SITE.arolsen },
  { id: "goslar-women-back", src: "asset:goslar-women-back.jpg", ratio: "1264/1800", fam: "guterman", who: ["rachel"], kind: K_POST, t: ["Reverse of the Goslar committee list, 15 Jul 1946", "גב רשימת הוועד בגוסלר, 15.7.1946"], short: ["Goslar committee list, reverse", "רשימת הוועד בגוסלר, גב"], by: GOS_BY, cap: ["The reverse of the Jewish Committee in Goslar list of registered women, 15 Jul 1946, whose front includes Rachela Guterman. The same 1950 ITS stamps appear.", "הגב של רשימת הנשים הרשומות של הוועד היהודי בגוסלר, 15.7.1946, שבחזיתה רחלה גוטרמן. אותן חותמות ITS מ־1950."], href: AR_GOSW.href, lt: ["Arolsen record 78798734", "רישום בארולסן 78798734"], site: SITE.arolsen },
  { id: "zag-t64864", src: "asset:zaglebie-judenrat-t64864-1940.jpg", ratio: "2400/1767", fam: "guterman", who: ["kalman", "malka"], kind: ["Judenrat record", "רישום יודנראט"], t: ["Judenrat support request T64864: Kalma Guterman, Modrzejowska 31, 1940", "בקשת תמיכה ליודנראט T64864: קלמה גוטרמן, מוג'ז'יובסקה 31, 1940"], short: ["Judenrat request, 1940", "בקשת יודנראט, 1940"], by: ["Treuhandstelle Sosnowitz, support requests, 1940 · Zagłębie Records", "טרויהנדשטלה סוסנוביץ, בקשות תמיכה, 1940 · Zagłębie Records"], cap: ["This scan shows two facing pages. The left page is folio 210, the reverse of a different applicant’s form, and is not part of Kalma Guterman’s letter. The right page is folio 211, the front of his letter: a support request to the Treuhandstelle for Kalma Guterman, residing at Sosnowitz, Modrowgasse 31. The confiscated property is a shoe shop at Sosnowitz, Modrowgasse 29. The monthly support is corrected in red from 36 RM to 32 RM, and the total from 180 RM to 160 RM, for May–September 1940. A translation of the letter is on Rachel’s family page.", "בסריקה זו שני עמודים זה מול זה. העמוד השמאלי הוא דף 210, גב הטופס של מבקש אחר, ואינו חלק ממכתבו של קלמה גוטרמן. העמוד הימני הוא דף 211, חזית מכתבו: בקשת תמיכה ללשכת הנאמנות עבור קלמה גוטרמן, המתגורר בסוסנוביץ, מודרובגאסה 31. הרכוש שהוחרם הוא חנות נעליים בסוסנוביץ, מודרובגאסה 29. התמיכה החודשית תוקנה באדום מ־36 ל־32 רייכסמארק, והסכום הכולל מ־180 ל־160 רייכסמארק, עבור מאי–ספטמבר 1940. תרגום המכתב מופיע בדף משפחתה של רחל."], href: "https://zaglebie-records.pages.dev/sosnowiec/requests/?lang=en#/d/T64864", lt: ["Zagłębie Records, request T64864", "Zagłębie Records, בקשה T64864"], site: ["Zagłębie Records · Sosnowiec", "Zagłębie Records · סוסנוביץ"] },
  { id: "zag-t64864-rev", src: "asset:zaglebie-judenrat-t64864-1940-reverse.jpg", ratio: "2400/1761", fam: "guterman", who: ["kalman", "malka"], kind: ["Judenrat record", "רישום יודנראט"], t: ["Reverse of Judenrat support request T64864, 7 October 1940", "גב בקשת התמיכה ליודנראט T64864, 7 באוקטובר 1940"], short: ["Judenrat request, reverse", "בקשת יודנראט, גב"], by: ["Treuhandstelle Sosnowitz, support requests, 1940 · Zagłębie Records", "טרויהנדשטלה סוסנוביץ, בקשות תמיכה, 1940 · Zagłębie Records"], cap: ["This scan shows two facing pages. The left page is folio 212, the handwritten reverse of Kalma Guterman’s letter, dated 7 October 1940: his wife Malka Guterman and 3 minor children aged 12, 17 and 19, with the monthly amounts. The right page is folio 213, the front of a different applicant’s form, and is not part of this letter. A translation of the note is on Rachel’s family page.", "בסריקה זו שני עמודים זה מול זה. העמוד השמאלי הוא דף 212, הגב בכתב יד של מכתבו של קלמה גוטרמן, מ־7 באוקטובר 1940: אשתו מלכה גוטרמן ושלושה ילדים קטינים בני 12, 17 ו־19, עם הסכומים החודשיים. העמוד הימני הוא דף 213, חזית הטופס של מבקש אחר, ואינו חלק ממכתב זה. תרגום ההערה מופיע בדף משפחתה של רחל."], href: "https://zaglebie-records.pages.dev/sosnowiec/requests/?lang=en#/d/T64864", lt: ["Zagłębie Records, request T64864", "Zagłębie Records, בקשה T64864"], site: ["Zagłębie Records · Sosnowiec", "Zagłębie Records · סוסנוביץ"] },
  { id: "zag-srodula-12", src: "asset:zaglebie-srodula-list-12-1943.jpg", ratio: "1878/2400", fam: "guterman", who: ["rachel", "kalman", "malka", "david", "karola"], kind: ["Ghetto list", "רשימת גטו"], t: ["Środula ghetto transfer list no. 12, Feb 1943, page 7: the Gutterman household", "רשימת ההעברה לגטו שרדולה מס' 12, פברואר 1943, עמוד 7: משק הבית של גוטרמן"], short: ["Środula list, 1943", "רשימת שרדולה, 1943"], by: ["Środula transfer lists, 1943 · Zagłębie Records", "רשימות ההעברה לשרדולה, 1943 · Zagłębie Records"], cap: ["Rows 149–153: ‘GUTTERMAN Kałma Israel’, 20.5.1895, Bendsburg; ‘Małka Sara’, 17.3.1895, Bendsburg; ‘Rachela Sara’, 25.5.1920, Sosnowitz; ‘Dawid Israel’, 10.8.1922, Sosnowitz; ‘Karola Sara’, 26.3.1927, Sosnowitz. Previous address ‘Modrowgasse 31’, new address ‘Zeilenweg 50’ (Stefana Okrzei 50), with ditto marks for rows 150–153. The first name in row 149 is hard to read (the site gives Kaźma/Kałma). The list records moves of 25–28 Feb 1943 and is dated 18 March 1943.", "שורות 149–153: ‘GUTTERMAN Kałma Israel’, 20.5.1895, בנדסבורג; ‘Małka Sara’, 17.3.1895, בנדסבורג; ‘Rachela Sara’, 25.5.1920, סוסנוביץ; ‘Dawid Israel’, 10.8.1922, סוסנוביץ; ‘Karola Sara’, 26.3.1927, סוסנוביץ. כתובת קודמת ‘Modrowgasse 31’, כתובת חדשה ‘Zeilenweg 50’ (סטפנה אוקז'יי 50), עם סימני כנ״ל בשורות 150–153. השם הפרטי בשורה 149 קשה לקריאה (האתר נותן Kaźma/Kałma). הרשימה מתעדת העברות של 25–28 בפברואר 1943 ומתוארכת 18 במרץ 1943."], href: "https://zaglebie-records.pages.dev/sosnowiec/lists/img/IMG_20230102_140730.jpg", lt: ["Scan on Zagłębie Records", "הסריקה ב־Zagłębie Records"], site: ["Zagłębie Records · Sosnowiec", "Zagłębie Records · סוסנוביץ"] },
];
const EV_DOCS: Record<string, string[]> = {
  "Kalman Guterman is born in Sosnowiec": ["pot-kalman-1956"],
  "Malka Guterman is born in Chrzanów": ["pot-malka-1956"],
  "Dov David (Bolek) Goldblum is born in Lipno": ["pot-dov-1956"],
  "Rachel Guterman is born in Sosnowiec": ["dp-rachela-front"],
  "Shoshana Goldblum is born in Lipno": ["pot-shoshana-1956"],
  "Yosef Goldblum is born in Lipno": ["pot-yosef-1956", "pot-yosef-1999"],
  "Kalman Guterman is murdered at Auschwitz": ["pot-kalman-1956"],
  "Bolek and Shoshana Goldblum are murdered at Auschwitz": ["pot-dov-1956", "pot-shoshana-1956"],
  "Deportation from Piotrków to Treblinka": ["pot-aharon-1999", "pot-bela-1999", "pot-rakhel-1999", "pot-beniamin-1999", "pot-aron-1956"],
  "David and Karola Guterman are murdered at Auschwitz": ["pot-kalman-1956"],
  "Malka Guterman dies at Auschwitz": ["pot-malka-1956"],
  "Tzvi is deported to Auschwitz-Birkenau": ["list-auschwitz-b4954"],
  "Yosef Goldblum is murdered at Auschwitz": ["pot-yosef-1999", "pot-yosef-1956"],
  "Hersz Goldblum on the Auschwitz–Buchenwald transport list": ["bw-property", "bw-envelope", "bw-mail", "bw-work", "list-auschwitz-b4954"],
  "Rachela Guterman is registered in Goslar": ["goslar-women", "goslar-women-back", "goslar-p1", "goslar-p1-back"],
  "Bela (Bella-Malka) is born in Goslar": ["goslar-p3", "goslar-p3-back"],
  "The Goldblums are registered in Goslar": ["goslar-p3", "goslar-p3-back", "goslar-p1", "goslar-p1-back", "ajdc-card"],
  "Rachela Goldblum registers with the IRO": ["dp-rachela-front", "dp-rachela-back"],
  "Tzvi and Rachel file Pages of Testimony": ["pot-aron-1956", "pot-dov-1956", "pot-shoshana-1956", "pot-yosef-1956", "pot-kalman-1956", "pot-malka-1956"],
  "Tzvi files new Pages of Testimony": ["pot-aharon-1999", "pot-bela-1999", "pot-rakhel-1999", "pot-yosef-1999", "pot-beniamin-1999"],
};
const STOP_DOCS: Record<string, string[]> = { auschwitz: ["list-auschwitz-b4954"], buchenwald: ["bw-property", "bw-envelope", "bw-mail", "bw-work"] };
const GAL_OPTS: [string, B][] = [["all", ["All", "הכול"]], ["tzvi", ["Tzvi", "צבי"]], ["goldblum", ["Goldblum family", "משפחת גולדבלום"]], ["rachel", ["Rachel", "רחל"]], ["guterman", ["Guterman family", "משפחת גוטרמן"]]];
const galMatch = (d: Doc, g: string): boolean => g === "all" || (g === "tzvi" || g === "rachel" ? d.who.includes(g) : d.fam === g);

type Era = "wartime" | "dp" | "later";
type DocMeta = { date: B; place: B; person: B; era: Era; line: B; translation?: boolean };
const DOC_META: Record<string, DocMeta> = {
  "zag-t64864": { date: ["October 1940", "אוקטובר 1940"], place: ["Sosnowiec", "סוסנוביץ"], person: ["Rachel’s household", "משק הבית של רחל"], era: "wartime", line: ["Judenrat support request T64864 for Kalma Guterman, with the home at Modrzejowska 31 and the shoe shop at Modrzejowska 29.", "בקשת תמיכה ליודנראט T64864 לקלמה גוטרמן, עם הבית במוג'ז'יובסקה 31 וחנות הנעליים במוג'ז'יובסקה 29."], translation: true },
  "zag-t64864-rev": { date: ["7 October 1940", "7 באוקטובר 1940"], place: ["Sosnowiec", "סוסנוביץ"], person: ["Rachel’s household", "משק הבית של רחל"], era: "wartime", line: ["The reverse names Malka Guterman and three minor children aged 12, 17 and 19.", "הגב מונה את מלכה גוטרמן ושלושה ילדים קטינים בני 12, 17 ו־19."], translation: true },
  "zag-srodula-12": { date: ["February 1943", "פברואר 1943"], place: ["Sosnowiec", "סוסנוביץ"], person: ["Rachel and her family", "רחל ומשפחתה"], era: "wartime", line: ["Środula transfer list no. 12, rows 149–153, moves the household from Modrzejowska 31 to Stefana Okrzei 50.", "רשימת ההעברה לשרדולה מס' 12, שורות 149–153, מעבירה את משק הבית ממוג'ז'יובסקה 31 לסטפנה אוקז'יי 50."], translation: true },
  "list-auschwitz-b4954": { date: ["26 January 1945", "26 בינואר 1945"], place: ["Auschwitz", "אושוויץ"], person: ["Tzvi", "צבי"], era: "wartime", line: ["Printed list entry B-4954, Hersz Goldblum, born 23 September 1923 in Lipno, evacuated to Buchenwald.", "רישום ברשימה מודפסת, B-4954, Hersz Goldblum, יליד 23 בספטמבר 1923 בליפנו, פונה לבוכנוולד."] },
  "bw-envelope": { date: ["1945", "1945"], place: ["Buchenwald", "בוכנוולד"], person: ["Tzvi", "צבי"], era: "wartime", line: ["Cover of the Buchenwald file for Hersz Goldblum, prisoner no. 121133.", "עטיפת תיק בוכנוולד של Hersz Goldblum, אסיר מס' 121133."] },
  "bw-property": { date: ["26 January 1945", "26 בינואר 1945"], place: ["Buchenwald", "בוכנוולד"], person: ["Tzvi", "צבי"], era: "wartime", line: ["Property card signed Goldblum Hersz, admitted from Auschwitz.", "כרטיס חפצים בחתימת Goldblum Hersz, נקלט מאושוויץ."] },
  "bw-mail": { date: ["1945", "1945"], place: ["Buchenwald", "בוכנוולד"], person: ["Tzvi", "צבי"], era: "wartime", line: ["Mail-control card for prisoner 121133; the mail grids are blank.", "כרטיס פיקוח דואר לאסיר 121133; טבלאות הדואר ריקות."] },
  "bw-work": { date: ["1945", "1945"], place: ["Buchenwald", "בוכנוולד"], person: ["Tzvi", "צבי"], era: "wartime", line: ["Work card for prisoner 121133, occupation Schlosser.", "כרטיס עבודה לאסיר 121133, מקצוע Schlosser."] },
  "goslar-women": { date: ["15 July 1946", "15 ביולי 1946"], place: ["Goslar", "גוסלר"], person: ["Rachel", "רחל"], era: "dp", line: ["Front of the Goslar committee list of registered women, with Rachela Guterman.", "חזית רשימת הנשים של הוועד בגוסלר, ובה רחלה גוטרמן."] },
  "goslar-women-back": { date: ["15 July 1946", "15 ביולי 1946"], place: ["Goslar", "גוסלר"], person: ["Rachel", "רחל"], era: "dp", line: ["Reverse of the 15 July 1946 Goslar committee list.", "גב רשימת הוועד בגוסלר מ־15 ביולי 1946."] },
  "goslar-p1": { date: ["1947", "1947"], place: ["Goslar", "גוסלר"], person: ["Tzvi and Rachel", "צבי ורחל"], era: "dp", line: ["Front of the Goslar list, page 1: Heniek and Rachela Goldblum, nos. 47–48.", "חזית רשימת גוסלר, עמוד 1: הניק ורחלה גולדבלום, מס' 47–48."] },
  "goslar-p1-back": { date: ["1947", "1947"], place: ["Goslar", "גוסלר"], person: ["Tzvi and Rachel", "צבי ורחל"], era: "dp", line: ["Reverse of Goslar list page 1, with the 1950 ITS stamps.", "גב עמוד 1 של רשימת גוסלר, עם חותמות ITS מ־1950."] },
  "goslar-p3": { date: ["After April 1947", "אחרי אפריל 1947"], place: ["Goslar", "גוסלר"], person: ["Tzvi, Rachel and Bela", "צבי, רחל ובלה"], era: "dp", line: ["Front of the retyped Goslar list: Heniek, Rachela and Bella-Malka.", "חזית רשימת גוסלר שהוקלדה מחדש: הניק, רחלה ובלה-מלכה."] },
  "goslar-p3-back": { date: ["After April 1947", "אחרי אפריל 1947"], place: ["Goslar", "גוסלר"], person: ["Tzvi, Rachel and Bela", "צבי, רחל ובלה"], era: "dp", line: ["Reverse of Goslar list page 3.", "גב עמוד 3 של רשימת גוסלר."] },
  "ajdc-card": { date: ["9 October 1947", "9 באוקטובר 1947"], place: ["Belsen camp", "מחנה בלזן"], person: ["Rachel", "רחל"], era: "dp", line: ["Joint Location Service card for Rachela Goldblum, address Gundenstraße 1, Goslar.", "כרטיס שירות האיתור של הג'וינט לרחלה גולדבלום, כתובת Gundenstraße 1, גוסלר."] },
  "dp-rachela-front": { date: ["1949", "1949"], place: ["Bergen-Belsen (Hohne)", "ברגן-בלזן (הונה)"], person: ["Rachel", "רחל"], era: "dp", line: ["Front of Rachela Goldblum’s IRO card, no. 306844.", "חזית כרטיס ה־IRO של רחלה גולדבלום, מס' 306844."] },
  "dp-rachela-back": { date: ["22 April 1949", "22 באפריל 1949"], place: ["Bergen-Belsen (Hohne)", "ברגן-בלזן (הונה)"], person: ["Rachel", "רחל"], era: "dp", line: ["Back of the IRO card: housewife, registered 22 April 1949.", "גב כרטיס ה־IRO: עקרת בית, נרשמה ב־22 באפריל 1949."] },
  "pot-aron-1956": { date: ["1950s", "שנות ה־50"], place: ["Israel", "ישראל"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi for his father, with Beniamin and Nikha.", "דף עד שמילא צבי לאביו, עם בנימין וניחה."] },
  "pot-dov-1956": { date: ["1950s", "שנות ה־50"], place: ["Israel", "ישראל"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi for his brother Dov David.", "דף עד שמילא צבי לאחיו דב דוד."] },
  "pot-shoshana-1956": { date: ["1950s", "שנות ה־50"], place: ["Israel", "ישראל"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi for his sister Shoshana.", "דף עד שמילא צבי לאחותו שושנה."] },
  "pot-yosef-1956": { date: ["1950s", "שנות ה־50"], place: ["Israel", "ישראל"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi for his brother Yosef.", "דף עד שמילא צבי לאחיו יוסף."] },
  "pot-kalman-1956": { date: ["1950s", "שנות ה־50"], place: ["Israel", "ישראל"], person: ["Rachel", "רחל"], era: "later", line: ["Page of Testimony filed by Rachel for her father, with David and Karola.", "דף עד שמילאה רחל לאביה, עם דוד וקרולה."] },
  "pot-malka-1956": { date: ["1950s", "שנות ה־50"], place: ["Israel", "ישראל"], person: ["Rachel", "רחל"], era: "later", line: ["Page of Testimony filed by Rachel for Malka Guterman.", "דף עד שמילאה רחל למלכה גוטרמן."] },
  "pot-aharon-1999": { date: ["22 April 1999", "22 באפריל 1999"], place: ["Netanya", "נתניה"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi in Netanya for his father.", "דף עד שמילא צבי בנתניה לאביו."] },
  "pot-bela-1999": { date: ["22 April 1999", "22 באפריל 1999"], place: ["Netanya", "נתניה"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi in Netanya for his mother.", "דף עד שמילא צבי בנתניה לאמו."] },
  "pot-rakhel-1999": { date: ["22 April 1999", "22 באפריל 1999"], place: ["Netanya", "נתניה"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi in Netanya for his sister Rakhel.", "דף עד שמילא צבי בנתניה לאחותו רחל."] },
  "pot-yosef-1999": { date: ["22 April 1999", "22 באפריל 1999"], place: ["Netanya", "נתניה"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi in Netanya for his brother Yosef.", "דף עד שמילא צבי בנתניה לאחיו יוסף."] },
  "pot-beniamin-1999": { date: ["22 April 1999", "22 באפריל 1999"], place: ["Netanya", "נתניה"], person: ["Goldblum family", "משפחת גולדבלום"], era: "later", line: ["Page of Testimony filed by Tzvi in Netanya for his brother Beniamin.", "דף עד שמילא צבי בנתניה לאחיו בנימין."] },
};
const RACHEL_WARTIME = ["zag-t64864", "zag-t64864-rev", "zag-srodula-12"];
const RACHEL_DP = ["goslar-women", "goslar-women-back", "goslar-p1", "goslar-p1-back", "goslar-p3", "goslar-p3-back", "ajdc-card", "dp-rachela-front", "dp-rachela-back"];
const RACHEL_LATER = ["pot-kalman-1956", "pot-malka-1956"];
const TZVI_WARTIME = ["list-auschwitz-b4954", "bw-envelope", "bw-property", "bw-mail", "bw-work"];
const TZVI_DP = ["goslar-p1", "goslar-p1-back", "goslar-p3", "goslar-p3-back"];
const TZVI_LATER = ["pot-aron-1956", "pot-dov-1956", "pot-shoshana-1956", "pot-yosef-1956", "pot-aharon-1999", "pot-bela-1999", "pot-rakhel-1999", "pot-yosef-1999", "pot-beniamin-1999"];

const DIFFS: [B, B, B, B][] = [
  [["Tzvi's birth date", "תאריך הלידה של צבי"], ["23 Oct 1923 (Yad Vashem registration; catalogue entry for the 2006 interview)", "23 באוקטובר 1923 (רישום הניצולים ביד ושם; כרטיס הקטלוג של ראיון 2006)"], ["23 Sep 1923 (Tzvi's own words, Yad Vashem transcript; 1945 transport list, USHMM and JewishGen; Buchenwald cards; printed Auschwitz list; Pinkas HaNitzolim I; Sharit haPlatah)", "23 בספטמבר 1923 (דבריו של צבי, תמלול יד ושם; רשימת המשלוח מ־1945, USHMM ו־JewishGen; כרטיסי בוכנוולד; רשימת אושוויץ מודפסת; פנקס הניצולים א'; שארית הפליטה)"], ["23 September 1923 is confirmed by the family (Gidon, Dec 2026), and the page uses that date. The 26 Jan 1945 transport list agrees with the family's date. The Yad Vashem catalogue and the survivor registration give 23 October 1923.", "23 בספטמבר 1923 מאומת לפי המשפחה (גדעון, דצמבר 2026), והדף משתמש בתאריך זה. רשימת המשלוח מ־26 בינואר 1945 תואמת את תאריך המשפחה. קטלוג יד ושם ורישום הניצולים נותנים 23 באוקטובר 1923."]],
  [["A different Zwi Hirsch Goldblum", "צבי הירש גולדבלום אחר"], ["Tzvi: b. 23 Sep 1923 Lipno, father Aharon Eliahu", "צבי: יליד 23 בספטמבר 1923 בליפנו, אביו אהרן אליהו"], ["Arolsen card: Zwi Hirsch Goldblum, b. 23 Oct 1927 Piotrków, father Moses", "כרטיס בארולסן: Zwi Hirsch Goldblum, יליד 23 באוקטובר 1927 בפיוטרקוב, אביו Moses"], ["Same day of the month (23), but the month, year and father do not match.", "אותו יום בחודש (23), אבל החודש, השנה והאב אינם תואמים."]],
  [["Bolek's death", "מותו של בולק"], ["Auschwitz, 1942 (his page)", "אושוויץ, 1942 (דף העד)"], ["Killed in Russia helping a friend onto a train (memoir)", "נהרג ברוסיה כשעזר לחבר לעלות על רכבת (זיכרונות)"], ["", ""]],
  [["Yosef", "יוסף"], ["Born 1928, a student; Auschwitz 1944 (the 1950s page; the year is written over)", "יליד 1928, תלמיד; אושוויץ 1944 (הדף משנות ה־50; השנה כתובה מעל מחיקה)"], ["Age 25 at death, an accountant (the 1999 page); an elder brother who came back from Russia and was murdered (memoir)", "בן 25 במותו, רואה חשבון (הדף מ־1999); אח גדול שחזר מרוסיה ונרצח (זיכרונות)"], ["Tzvi filed both pages, 40 years apart. The 1999 page agrees with the memoir. In the video he is the eldest brother, about 22–23 in 1939, with Tzvi until autumn 1944; this backs the 1999 page and the memoir.", "צבי מילא את שני הדפים, בהפרש של 40 שנה. הדף מ־1999 תואם את הזיכרונות. בסרטון הוא האח הבכור, בן 22–23 בערך ב־1939, עם צבי עד סתיו 1944; זה תומך בדף מ־1999 ובזיכרונות."]],
  [["The brother with Tzvi", "האח שהיה עם צבי"], ["A brother at the border and in the Nov 1944 escape (catalogue summary)", "אח בגבול ובניסיון הבריחה בנובמבר 1944 (תקציר הקטלוג)"], ["Yosef, at the border camp, Ostrowiec and Birkenau until autumn 1944; no escape is heard (video: Tzvi names Yosef as the eldest; in the camps he says 'my big brother')", "יוסף, במחנה הגבול, באוסטרובייץ ובבירקנאו עד סתיו 1944; לא נשמע ניסיון בריחה (סרטון: צבי מזכיר את יוסף כבכור; במחנות הוא אומר ׳אחי הגדול׳)"], ["Resolved by the video: Yosef. Bolek is not mentioned after he leaves for Russia.", "הוכרע בסרטון: יוסף. בולק אינו מוזכר אחרי שיצא לרוסיה."]],
  [["Father's trade and place", "מקצוע האב ומקומו"], ["Jewel trader; goldsmith (pages 980847, 929374)", "סוחר תכשיטים; צורף (דפים 980847, 929374)"], ["Watchmaker (memoir)", "שען (זיכרונות)"], ["The two pages also give Piotrków and Piotrków Kujawski. In the video: goldsmith and watch repairer, shop at the front of the home.", "בשני הדפים גם מופיעים פיוטרקוב ופיוטרקוב קויאבסקי. בסרטון: צורף ומתקן שעונים, חנות בחזית הבית."]],
  [["Mother's wartime place", "מקום האם במלחמה"], ["Piotrewicze, Nowogrodek (page 987797)", "Piotrewicze, נובוגרודק (דף 987797)"], ["Piotrków ghetto, 1941 (video)", "גטו פיוטרקוב, 1941 (סרטון)"], ["The video agrees with the family path; 'Piotrewicze' looks like a slip (inference).", "הסרטון מתאים לדרך המשפחה; ׳Piotrewicze׳ נראה כטעות (הסקה)."]],
  [["Mother's given name", "שמה הפרטי של האם"], ["Bela Malka; Bela", "בלה מלכה; בלה"], ["Feiga; 'Kela' Malka; 'Beyla Feiga' (Tzvi in 2006, Yad Vashem transcript)", "פייגה; 'קלה' מלכה; ׳ביילה פייגה׳ (צבי ב־2006, תמלול יד ושם)"], ["Likely one woman's names and spelling variants. Gidon confirms that the family knows her as Bela Malka. In the Yad Vashem transcript Tzvi himself says 'Beyla Feiga' (0:02:44), so the captions heard it right; whether she had two names is open.", "כנראה שמותיה של אישה אחת וגרסאות כתיב. גדעון מאשר שהמשפחה מכירה אותה כבלה מלכה. בתמלול יד ושם צבי עצמו אומר ׳ביילה פייגה׳ (0:02:44), כך שהכתוביות שמעו נכון; אם היו לה שני שמות, פתוח."]],
  [["Piotrków liquidation", "חיסול גטו פיוטרקוב"], ["Mid-1942 (memoir); no date in the video", "אמצע 1942 (זיכרונות); אין תאריך בסרטון"], ["14–21 Oct 1942, work block July 1943 (Yad Vashem)", "14–21 באוקטובר 1942, גוש העבודה ביולי 1943 (יד ושם)"], ["Probably two stages of one process (inference). The interviewer's 'July 1943' fits the work block.", "כנראה שני שלבים של תהליך אחד (הסקה). ׳יולי 1943׳ של המראיינת מתאים לגוש העבודה."]],
  [["The car factory", "מפעל הקרונות"], ["At Auschwitz (memoir)", "באושוויץ (זיכרונות)"], ["At Ostrowiec, before Auschwitz (video, 1:21:34)", "באוסטרובייץ, לפני אושוויץ (סרטון, 1:21:34)"], ["The video settles it: the Hermann Göring factory at Ostrowiec.", "הסרטון מכריע: מפעל הרמן גרינג באוסטרובייץ."]],
  [["Chrzanów ghetto", "גטו חז'נוב"], ["Listed (registration)", "מופיע (רישום הניצולים)"], ["Not mentioned (video, catalogue summary, memoir)", "אינו מוזכר (סרטון, תקציר הקטלוג, זיכרונות)"], ["", ""]],
  [["The November 1944 rescue", "ההצלה בנובמבר 1944"], ["An SS man calls an identical number (memoir); a failed escape with a brother (catalogue summary)", "איש אס־אס קורא למספר זהה (זיכרונות); ניסיון בריחה כושל עם אח (תקציר הקטלוג)"], ["The French block elder, Marcel, pulls him out of the line at a selection; no escape (video, 1:45:00)", "ראש הבלוק הצרפתי, מרסל, מושך אותו מהשורה בסלקציה; אין בריחה (סרטון, 1:45:00)"], ["Possibly one event told three ways; the video is the fullest account (inference). The catalogue's 'failed escape with a brother' matches his eldest brother's failed crossing to Russia (0:56:00), not an escape by Tzvi; the summary may merge two episodes (inference).", "אולי אירוע אחד שמסופר בשלוש דרכים; הסרטון הוא התיאור המלא ביותר (הסקה). ׳ניסיון הבריחה הכושל עם אח׳ של הקטלוג תואם את חציית הגבול הכושלת של אחיו הבכור לרוסיה (0:56:00), ולא בריחה של צבי; ייתכן שהתקציר ממזג שני אירועים (הסקה)."]],
  [["Shoshana", "שושנה"], ["A sister, b. 1923; Auschwitz 1942 (her page)", "אחות, ילידת 1923; אושוויץ 1942 (דף העד)"], ["Not named among six children and a household of nine (video and Yad Vashem transcript, 0:02:55)", "אינה מוזכרת בין שישה ילדים ובית של תשע נפשות (סרטון ותמלול יד ושם, 0:02:55)"], ["The transcript, not only the captions, leaves her out; who she was is open.", "התמלול, ולא רק הכתוביות, משמיט אותה; מי הייתה פתוח."]],
  [["Date of liberation", "תאריך השחרור"], ["28 April 1945, Dora-Nordhausen (his registration; the video, 2:19:00)", "28 באפריל 1945, דורה-נורדהאוזן (רישום הניצולים; הסרטון, 2:19:00)"], ["11 April 1945 for the Dora camp and Nordhausen (US sources)", "11 באפריל 1945 למחנה דורה ולנורדהאוזן (מקורות אמריקאיים)"], ["His hospital may have been elsewhere, or the date is a later one; open.", "ייתכן שבית החולים שלו היה במקום אחר, או שהתאריך מאוחר יותר; פתוח."]],
  [["Where Tzvi and Rachel met", "היכן נפגשו צבי ורחל"], ["In a DP camp (family account)", "במחנה עקורים (לפי המשפחה)"], ["In a hotel for freed prisoners in an unnamed German town; he avoided camps (video, 2:24:46)", "במלון לאסירים משוחררים בעיירה גרמנית ללא שם; הוא נמנע ממחנות (סרטון, 2:24:46)"], ["Records link Rachela to the Belsen camp and both to Goslar; open.", "רישומים קושרים את רחלה למחנה בלזן ואת שניהם לגוסלר; פתוח."]],
  [["When the Jews left Lipno", "מתי עזבו יהודי ליפנו"], ["1–21 December 1939 (Lipno's history)", "1–21 בדצמבר 1939 (תולדות ליפנו)"], ["One to three weeks after the September assembly (video, 0:48:34)", "שבוע עד שלושה שבועות אחרי ההתכנסות בספטמבר (סרטון, 0:48:34)"], ["His sense of time may be compressed, or the family left early.", "ייתכן שתחושת הזמן שלו מכווצת, או שהמשפחה עזבה מוקדם."]],
  [["The assembly in Lipno", "ההתכנסות בליפנו"], ["The football ground (memoir)", "מגרש הכדורגל (זיכרונות)"], ["A large market place (video, 0:45:00)", "כיכר שוק גדולה (סרטון, 0:45:00)"], ["Probably the same event told with different details (inference).", "כנראה אותו אירוע בפרטים שונים (הסקה)."]],
  [["Kalman Guterman's death", "מותו של קלמן גוטרמן"], ["Auschwitz, 1941 (his page)", "אושוויץ, 1941 (דף העד)"], ["Large Sosnowiec deportations began May 1942; Środula transfer list no. 12 lists him alive in Sosnowiec in February 1943", "הגירושים הגדולים מסוסנוביץ החלו במאי 1942; ברשימת ההעברה לשרדולה מס' 12 הוא רשום כחי בסוסנוביץ בפברואר 1943"], ["Some men were sent to Auschwitz for labour in 1941, but the 1943 list shows he was still in Sosnowiec then. The year on his page may be wrong.", "גברים אחדים נשלחו לעבודה באושוויץ ב־1941, אבל רשימת 1943 מראה שהיה עדיין בסוסנוביץ אז. ייתכן שהשנה בדף שלו שגויה."]],
  [["Tzvi's birth year in Goslar", "שנת הלידה של צבי בגוסלר"], ["1923 (all wartime records, Yad Vashem)", "1923 (כל הרישומים מימי המלחמה, יד ושם)"], ["'Heniek, 23.9.25, Lipno' on both Goslar lists, 1947", "'Heniek, 23.9.25, Lipno' בשתי רשימות גוסלר, 1947"], ["Same day, month and town, so the same man; '25' is probably a clerk's error, copied when the list was retyped.", "אותו יום, חודש ועיר, ולכן אותו אדם; '25' הוא כנראה טעות של פקיד, שהועתקה כשהרשימה הוקלדה מחדש."]],
  [["Bela's birthplace", "מקום הלידה של בלה"], ["In the DP camp (family account)", "במחנה העקורים (לפי המשפחה)"], ["Goslar, 13.4.47 (Goslar list)", "גוסלר, 13.4.47 (רשימת גוסלר)"], ["Perhaps the family's 'camp' is Goslar itself, or a hospital linked to a camp; open.", "אולי 'המחנה' שבזיכרון המשפחה הוא גוסלר עצמה, או בית חולים הקשור למחנה; פתוח."]],
  [["Henek's address in Goslar", "הכתובת של הנק בגוסלר"], ["Gundenstr. (list p. 1)", "Gundenstr. (רשימה, עמ' 1)"], ["Mauerstr. 3, while Rachela and Bella-Malka are at Gundenstr. 1 (retyped list p. 3)", "Mauerstr. 3, בזמן שרחלה ובלה-מלכה ב־Gundenstr. 1 (הרשימה שהוקלדה מחדש, עמ' 3)"], ["Not explained; perhaps a move or a lodging arrangement.", "לא מוסבר; אולי מעבר דירה או סידור מגורים."]],
  [["Mania Guterman's birthplace", "מקום הלידה של מניה גוטרמן"], ["Wien (list of registered Jews, 1947)", "וינה (רשימת היהודים הרשומים, 1947)"], ["Sosnowicz (Jewish Committee list, 1946)", "סוסנוביץ (רשימת הוועד היהודי, 1946)"], ["Dates on the 1946 list are hard to read.", "התאריכים ברשימת 1946 קשים לקריאה."]],
  [["Tzvi's mother's name on the immigrant list", "שם אמו של צבי ברשימת העולים"], ["Hana (חנה): Israel immigrant lists, 1949, via MyHeritage; a list error", "חנה: רשימות העולים לישראל, 1949, דרך MyHeritage; טעות ברשימה"], ["Bela Malka: confirmed by the family; also her own Page of Testimony, filed by Tzvi in 1999, and BillionGraves (via MyHeritage)", "בלה מלכה: מאושר על ידי המשפחה; גם דף העד שלה, שמילא צבי ב־1999, ו־BillionGraves (דרך MyHeritage)"], ["Resolved: Gidon confirms the family knew her as Bela Malka, so 'Hana' on the 1949 list is a mistake.", "הוכרע: גדעון מאשר שהמשפחה הכירה אותה כבלה מלכה, ולכן ׳חנה׳ ברשימת 1949 היא טעות."]],
  [["Kalman Guterman's birth year", "שנת הלידה של קלמן גוטרמן"], ["1887 (Page of Testimony filed by Rachel)", "1887 (דף העד שמילאה רחל)"], ["1895 (the 'Bendzin' tree on MyHeritage; seen on the free plan, unverified)", "1895 (העץ 'Bendzin' ב־MyHeritage; נצפה בחשבון החינמי, לא מאומת)"], ["A family-tree claim is only possible until a record backs it. The trees also give his death as 1943; his page says 1941.", "טענה בעץ משפחה היא רק אפשרית עד שרישום תומך בה. העצים נותנים גם את מותו ב־1943; בדף העד כתוב 1941."]],
  [["Kalman’s birth date and place", "תאריך ומקום הלידה של קלמן"], ["1887, Sosnowiec (Page of Testimony filed by Rachel)", "1887, סוסנוביץ (דף העד שמילאה רחל)"], ["20 May 1895, Będzin (Środula transfer list no. 12, Feb 1943)", "20 במאי 1895, בנדין (רשימת ההעברה לשרדולה מס' 12, פברואר 1943)"], ["The 1895 year matches the unverified MyHeritage tree above. Not resolved.", "שנת 1895 תואמת את עץ ה־MyHeritage הלא מאומת שלמעלה. לא הוכרע."]],
  [["Malka Guterman’s birth date and place", "תאריך ומקום הלידה של מלכה גוטרמן"], ["1890, Chrzanów (Page of Testimony filed by Rachel)", "1890, חז'נוב (דף העד שמילאה רחל)"], ["17 March 1895, Będzin (Środula transfer list no. 12, Feb 1943)", "17 במרץ 1895, בנדין (רשימת ההעברה לשרדולה מס' 12, פברואר 1943)"], ["Not resolved.", "לא הוכרע."]],
  [["Rachel’s birth year", "שנת הלידה של רחל"], ["25 May 1923, Sosnowiec (her 1949 IRO card; Goslar lists)", "25 במאי 1923, סוסנוביץ (כרטיס ה־IRO שלה מ־1949; רשימות גוסלר)"], ["25 May 1920, Sosnowiec (Środula transfer list no. 12, Feb 1943)", "25 במאי 1920, סוסנוביץ (רשימת ההעברה לשרדולה מס' 12, פברואר 1943)"], ["Same day and month. The October 1940 note lists three children aged 12, 17 and 19. Those ages do not settle which birth year is right.", "אותו יום ואותו חודש. בהערה מאוקטובר 1940 רשומים שלושה ילדים בני 12, 17 ו־19. הגילים האלה אינם מכריעים איזו שנת לידה נכונה."]],
  [["Year of aliyah", "שנת העלייה"], ["19 Aug 1949, ship Anna Marie (Israel immigrant lists, via MyHeritage); the video testimony summary says 1949", "19.8.1949, האונייה אנה מרי (רשימות העולים לישראל, דרך MyHeritage); תקציר עדות הווידאו אומר 1949"], ["Rachela's IRO card, registered 22 Apr 1949, is dated 19 Oct 1949, two months after the arrival", "כרטיס ה־IRO של רחלה, שנרשם ב־22 באפריל 1949, מתוארך 19 באוקטובר 1949, חודשיים אחרי ההגעה"], ["The date on the card may be misread or written up later. The arrival list records the voyage itself, so it is the better guide to when they arrived (inference).", "ייתכן שהתאריך בכרטיס נקרא לא נכון או נרשם מאוחר יותר. רשימת ההגעה מתעדת את ההפלגה עצמה, ולכן היא המדריך הטוב יותר למועד ההגעה (הסקה)."]],
  [["Malka Guterman's relationship to Rachel", "הקרבה בין מלכה גוטרמן לרחל"], ["Rachel's mother: the handwritten relationship on page 1997012 is read as 'אמא'", "אמה של רחל: הקרבה בכתב יד בדף 1997012 נקראת 'אמא'"], ["Kalman's page leaves the wife's name blank; the October 1940 Judenrat note names Malka Guterman as Kalman's wife", "בדף של קלמן שם האישה ריק; הערת היודנראט מאוקטובר 1940 מציינת את מלכה גוטרמן כאשתו של קלמן"], ["Treated as confirmed that Malka was Rachel's mother. The relationship word is handwritten. Her maiden name remains unknown. Birth date and place still differ between the page and the 1943 list.", "נחשב למאומת שמלכה הייתה אמה של רחל. מילת הקרבה כתובה בכתב יד. שם הנעורים שלה עדיין לא ידוע. תאריך ומקום הלידה עדיין שונים בין הדף לרשימת 1943."]],
  [["Bela Malka's place of death", "מקום מותה של בלה מלכה"], ["Treblinka, 1942 (page 987797, filed by Tzvi)", "טרבלינקה, 1942 (דף 987797, מילא צבי)"], ["Auschwitz, 1942 (page 348722, filed by Tzvi as Bella Goldblum)", "אושוויץ, 1942 (דף 348722, מילא צבי לבלה גולדבלום)"], ["Same parents, same submitter and same town, so the same woman. Yad Vashem keeps the two pages as separate entries. The year agrees; the place of death does not. Not resolved.", "אותם הורים, אותו ממלא ואותה עיר, ולכן אותה אישה. יד ושם משאיר את שני הדפים כרשומות נפרדות. השנה זהה; מקום המוות לא. לא הוכרע."]],
];

const TODO: { tx: B; done: boolean; m?: B }[] = [
  { tx: ["Video testimony 5730624: summary read", "עדות וידאו 5730624: התקציר נקרא"], done: true, m: ["The full recording was read through its Hebrew auto-captions on 6 Dec 2026; a person should still listen to the garbled parts", "ההקלטה המלאה נקראה דרך הכתוביות האוטומטיות בעברית ב־6 בדצמבר 2026; אדם עדיין צריך להאזין לחלקים המשובשים"] },
  { tx: ["Survivor registration cluster 13334233 (4 records, form 12770582): read", "אשכול רישום הניצולים 13334233 (4 רישומים, טופס 12770582): נקרא"], done: true },
  { tx: ["Pages of Testimony for Tzvi's parents and all six siblings: read", "דפי העד להורי צבי ולכל ששת אחיו: נקראו"], done: true },
  { tx: ["Pages Rachel filed for Kalman, David, Karola and Malka Guterman: read", "הדפים שמילאה רחל לקלמן, דוד, קרולה ומלכה גוטרמן: נקראו"], done: true },
  { tx: ["Second page of Rakhel Goldblum's data-submitter results (9 more items)", "העמוד השני של התוצאות שבהן רחל גולדבלום היא ממלאת הדף (עוד 9 פריטים)"], done: false, m: ["May name more of her family", "עשוי לחשוף בני משפחה נוספים"] },
  { tx: ["Unopened Sosnowiec Guterman pages, and Rakhel Gutman 8929279", "דפי גוטרמן מסוסנוביץ שטרם נפתחו, ורחל גוטמן 8929279"], done: false },
  { tx: ["Rachel's own survivor registration or testimony", "רישום ניצולים או עדות של רחל עצמה"], done: false, m: ["None found so far", "לא נמצאו עד כה"] },
  { tx: ["Yad Vashem pages 16953506, 16953504 and 16955093", "דפי יד ושם 16953506, 16953504 ו־16955093"], done: false },
  { tx: ["Bella Goldblum, page 348722", "בלה גולדבלום, דף 348722"], done: true, m: ["Read 27 Dec 2026: filed by Tzvi; born 1890 Lipno; parents Avraham Yitzkhak and Nikha; Auschwitz 1942. Treated as Bela Malka; death place differs from 987797", "נקרא ב־27 בדצמבר 2026: מילא צבי; ילידת 1890 בליפנו; ההורים אברהם יצחק וניחה; אושוויץ 1942. מזוהה כבלה מלכה; מקום המוות שונה מ־987797"] },
  { tx: ["Moshe, Paula and Shmuel Goldblum, pages 9510577–80", "משה, פאולה ושמואל גולדבלום, דפים 9510577–80"], done: false, m: ["Probably another family", "כנראה משפחה אחרת"] },
  { tx: ["Request a copy of Tzvi's video testimony from the Yad Vashem archive (file 12952)", "לבקש מארכיון יד ושם עותק של עדות הווידאו של צבי (תיק 12952)"], done: true, m: ["Not needed: the full recording is on Yad Vashem's Hebrew YouTube channel", "אין צורך: ההקלטה המלאה נמצאת בערוץ היוטיוב העברי של יד ושם"] },
  { tx: ["Buchenwald and Auschwitz prisoner numbers", "מספרי האסיר בבוכנוולד ובאושוויץ"], done: true, m: ["Found: B-4954 (printed Auschwitz list) and 121133 (Buchenwald cards, Arolsen)", "נמצאו: B-4954 (רשימת אושוויץ מודפסת) ו־121133 (כרטיסי בוכנוולד, ארולסן)"] },
  { tx: ["Arolsen: Hersz Goldblum's Buchenwald file (4 scans) and Rachela Goldblum's IRO card (2 scans): read", "ארולסן: תיק בוכנוולד של Hersz Goldblum (4 סריקות) וכרטיס ה־IRO של רחלה גולדבלום (2 סריקות): נקראו"], done: true },
  { tx: ["Identify the place '45, DPACS, Holme' on Rachela's IRO card", "לזהות את המקום '45, DPACS, Holme' שבכרטיס ה־IRO של רחלה"], done: true, m: ["Probably Bergen-Belsen (Hohne): the Arolsen DP camp inventory lists DPACS 45 there", "כנראה ברגן-בלזן (הונה): מפתח מחנות העקורים של ארולסן משייך לשם את DPACS 45"] },
  { tx: ["Arolsen: Goslar lists and the Joint Location Service card (Belsen camp)", "ארולסן: רשימות גוסלר וכרטיס שירות האיתור של הג'וינט (מחנה בלזן)"], done: true, m: ["Found 5 Dec 2026: Rachela Guterman 1946; Heniek, Rachela and Bella-Malka (b. 13.4.47) in Goslar 1947. Not found there: ship, Rachel's wartime camps. Civil marriage later found from Goslar archive replies: 26 March 1949", "נמצא ב־5 בדצמבר 2026: רחלה גוטרמן 1946; הניק, רחלה ובלה-מלכה (ילידת 13.4.47) בגוסלר 1947. לא נמצאו שם: אונייה, המחנות של רחל במלחמה. הנישואים האזרחיים נמצאו אחר כך מתשובות ארכיון גוסלר: 26 במרץ 1949"] },
  { tx: ["Request Tzvi's full Arolsen file T/D 430.203 (16 documents, only 4 online) through the inquiry form; Arolsen answers relatives' inquiries free of charge", "לבקש את התיק המלא של צבי בארולסן T/D 430.203 (16 מסמכים, רק 4 ברשת) דרך טופס הפנייה; ארולסן עונה לפניות של קרובים ללא תשלום"], done: false, m: ["Might hold the emigration and Rachel's wartime path. The civil marriage date is already known from Goslar archive replies", "עשוי לכלול את ההגירה ואת דרכה של רחל במלחמה. תאריך הנישואים האזרחיים כבר ידוע מתשובות ארכיון גוסלר"] },
  { tx: ["Arolsen: Bergen-Belsen (Hohne) DP lists (Dok-ID 81967338–81969137) and IRO file T,391459, for Rachela, Hersz or Henryk, and baby Bela Goldblum", "ארולסן: רשימות העקורים של ברגן-בלזן (הונה, Dok-ID 81967338–81969137) ותיק IRO מס' T,391459, עבור רחלה, Hersz או Henryk, והתינוקת בלה גולדבלום"], done: false, m: ["Could confirm the camp and give Bela's birth date", "עשוי לאשר את המחנה ולתת את תאריך הלידה של בלה"] },
  { tx: ["Israel State Archives immigrant lists, 1949: open the original scan of the list (p. 115, scan 113 of 225 on MyHeritage) and check the entry, including the mother's name Hana", "רשימות העולים בארכיון המדינה, 1949: לפתוח את הסריקה המקורית של הרשימה (עמ' 115, סריקה 113 מתוך 225 ב־MyHeritage) ולבדוק את הרישום, כולל שם האם חנה"], done: false, m: ["The MyHeritage record is an index; the scan may show the address in Israel", "הרישום ב־MyHeritage הוא מפתח; הסריקה עשויה להראות את הכתובת בישראל"] },
  { tx: ["MyHeritage free index of the Israel immigration lists: search for the family", "המפתח החינמי של MyHeritage לרשימות העולים: חיפוש המשפחה"], done: true, m: ["Found 5 Dec 2026: Tzvi, Rachel and Bela Goldblum, arrived 19 Aug 1949, ship Anna Marie. Aliyah to-do resolved", "נמצא ב־5 בדצמבר 2026: צבי, רחל ובלה גולדבלום, הגיעו ב־19 באוגוסט 1949, האונייה אנה מרי. משימת העלייה נפתרה"] },
  { tx: ["Contact the managers of the MyHeritage family trees that include Tzvi or Rachel (see 'Relatives' family trees' under Records): ask what documents their entries rest on", "ליצור קשר עם מנהלי עצי המשפחה ב־MyHeritage שכוללים את צבי או את רחל (ראו 'עצי משפחה של קרובים' תחת רישומים): לשאול על אילו מסמכים נשענים הרישומים שלהם"], done: false, m: ["Possible relatives; Gidon decides whether and how to write", "קרובים אפשריים; גדעון מחליט אם וכיצד לכתוב"] },
  { tx: ["Look for Bela's birth in Goslar (April 1947) on other sites; it was not found on MyHeritage's free search", "לחפש את לידתה של בלה בגוסלר (אפריל 1947) באתרים אחרים; היא לא נמצאה בחיפוש החינמי של MyHeritage"], done: false },
  { tx: ["Arolsen: Tzvi's own DP card (as Hersz or Henryk Goldblum) and the 6 June 1945 Dora list (DocID 78792190)", "ארולסן: כרטיס העקור של צבי עצמו (כ־Hersz או Henryk Goldblum) ורשימת דורה מ־6 ביוני 1945 (DocID 78792190)"], done: false, m: ["Needs a browser. The civil marriage is already dated 26 March 1949 from Goslar archive replies; a Jewish wedding, if any, is still unknown", "דורש דפדפן. הנישואים האזרחיים כבר מתוארכים ל־26 במרץ 1949 לפי תשובות ארכיון גוסלר; חופה יהודית, אם הייתה, עדיין לא ידועה"] },
  { tx: ["Goslar civil marriage of Tzvi and Rachel, 26 March 1949", "הנישואים האזרחיים של צבי ורחל בגוסלר, 26 במרץ 1949"], done: true, m: ["Written replies dated 11 December 2026 from the Stadtarchiv Goslar and the Standesamt Goslar. The certificate itself has not been seen. Whether there was an earlier Jewish wedding is still open", "תשובות בכתב מ־11 בדצמבר 2026 מארכיון העיר גוסלר וממשרד הרישום בגוסלר. התעודה עצמה לא נראתה. עדיין פתוח אם הייתה חופה יהודית מוקדמת יותר"] },
  { tx: ["JRI-Poland Sosnowiec vital records for Guterman, with Kalman as father", "רישומי האוכלוסין של סוסנוביץ ב־JRI-Poland למשפחת גוטרמן, שאביהם קלמן"], done: true, m: ["Searched 5 Dec 2026: none found in the Sosnowiec or Chrzanów indexes", "נבדק ב־5 בדצמבר 2026: לא נמצאו באינדקסים של סוסנוביץ או חז'נוב"] },
  { tx: ["Order the scan of akta 106 (Piotrków Trybunalski, births 1893) for Aron Eliiasz Goldblum", "להזמין סריקה של אקט 106 (פיוטרקוב טריבונלסקי, לידות 1893) של Aron Eliiasz Goldblum"], done: false, m: ["Would name his parents and test the match with Tzvi's father", "יגלה את שמות הוריו ויבדוק את ההתאמה לאביו של צבי"] },
  { tx: ["Read the Monitor Polski 143/5/1946 notice from the Sosnowiec District Court about Ruchla Guterman", "לקרוא את ההודעה ב־Monitor Polski 143/5/1946 מבית המשפט המחוזי בסוסנוביץ בעניין Ruchla Guterman"], done: false, m: ["Could show whether it concerns Rachel's family", "יכול להראות אם היא נוגעת למשפחת רחל"] },
  { tx: ["Open the 22 Yad Vashem Goldblum entries from Lipno and the 5 Hershkorn entries", "לפתוח את 22 רישומי גולדבלום מליפנו ואת 5 רישומי הרשקורן ביד ושם"], done: false },
  { tx: ["Open Yad Vashem document 5730624 in a browser and compare its transcript, if it has one, with the YouTube captions", "לפתוח בדפדפן את מסמך יד ושם 5730624 ולהשוות את התמלול שלו, אם יש, לכתוביות היוטיוב"], done: true, m: ["Done 6 Dec 2026: the transcript was read and compared; see the Video testimony table", "בוצע ב־6 בדצמבר 2026: התמלול נקרא והושווה; ראו טבלת עדות הווידאו"] },
  { tx: ["Listen to the video at 1:30:57 (when he reached Birkenau: 'end of 1943', 'Rosh Hashanah' or August 1944)", "להאזין לסרטון ב־1:30:57 (מתי הגיע לבירקנאו: ׳סוף 1943׳, ׳ראש השנה׳ או אוגוסט 1944)"], done: false, m: ["The transcript carries no times, and the transcriber may have slipped on a date", "בתמלול אין זמנים, וייתכן שהמתמללת טעתה בתאריך"] },
  { tx: ["Find where Tzvi was liberated on 28 April 1945: Dora and Nordhausen were liberated on 11 April", "לברר היכן שוחרר צבי ב־28 באפריל 1945: דורה ונורדהאוזן שוחררו ב־11 באפריל"], done: false },
];

const SITE_VERSION = "v7";
const VERSIONS: { v: string; date: B; pr: number; title: B; items: B[] }[] = [
  { v: "v7", date: ["30 Dec 2026", "30 בדצמבר 2026"], pr: 7, title: ["Research notes and source materials added to the repository", "נוספו למאגר הערות המחקר וחומרי המקור"], items: [
    ["The research notes and source materials were added to the repository.", "הערות המחקר וחומרי המקור נוספו למאגר."],
  ] },
  { v: "v6", date: ["27 Dec 2026", "27 בדצמבר 2026"], pr: 6, title: ["Paternal Studinski and Gerber lines, and newly verified maternal updates", "קווי סטודינסקי וגרבר מצד האב, ועדכונים מאומתים מצד האם"], items: [
    ["The family tree now joins both halves: Goldblum and Guterman on the maternal side, Studinski and Gerber on the paternal side, meeting in Gidon Studinski, son of Ofer Studinski and Avivit née Goldblum.", "עץ המשפחה מחבר עכשיו את שני החצאים: גולדבלום וגוטרמן מצד האם, סטודינסקי וגרבר מצד האב, ונפגשים בגדעון סטודינסקי, בנם של עופר סטודינסקי ואביבית לבית גולדבלום."],
    ["Paternal Studinski line: Aryeh (HaKohen) and Esther Studinski, Kohanim buried in Berlin; their son Gidon Studinski, born 1929 in Germany, died 12 Jul 1978 and buried at HaDarom (Holon–Bat Yam).", "קו סטודינסקי מצד האב: אריה (הכהן) ואסתר סטודינסקי, כוהנים הקבורים בברלין; בנם גדעון סטודינסקי, יליד 1929 בגרמניה, נפטר ב־12 ביולי 1978 ונקבר בהדרום (חולון–בת ים)."],
    ["Paternal Gerber line: Shlomo Gerber, died 4 Jan 1986, and Sarah Gerber, died 11 Feb 1979, both buried at HaDarom; their daughter Rimona Studinski née Gerber, born 1933 in Israel, died 12 Jul 1997 and buried at Yarkon.", "קו גרבר מצד האב: שלמה גרבר, נפטר ב־4 בינואר 1986, ושרה גרבר, נפטרה ב־11 בפברואר 1979, שניהם קבורים בהדרום; בתם רימונה סטודינסקי לבית גרבר, ילידת 1933 בישראל, נפטרה ב־12 ביולי 1997 ונקברה בירקון."],
    ["Gidon Studinski (b. 1929) and Rimona née Gerber married on 20 Jan 1953 (Tel Aviv-Jaffa Rabbinate no. 87278). Their son Ofer married Avivit née Goldblum.", "גדעון סטודינסקי (יליד 1929) ורימונה לבית גרבר נישאו ב־20 בינואר 1953 (רבנות תל אביב־יפו מס' 87278). בנם עופר נישא לאביבית לבית גולדבלום."],
    ["Bela Malka Goldblum, née Hershkorn: a second Page of Testimony, Yad Vashem 348722, filed by Tzvi as Bella Goldblum, gives birth in 1890 in Lipno and death at Auschwitz in 1942, alongside page 987797's Treblinka 1942. The two death places are noted, not resolved.", "בלה מלכה גולדבלום לבית הרשקורן: דף עד שני, יד ושם 348722, שמילא צבי לבלה גולדבלום, נותן לידה ב־1890 בליפנו ומוות באושוויץ ב־1942, לצד טרבלינקה 1942 בדף 987797. שני מקומות המוות מצוינים, לא מוכרעים."],
    ["Malka (Malca) Guterman is now Rachel's mother, from the handwritten relationship line read as 'אמא' on page 1997012 and from the October 1940 Judenrat household note on T64864 naming her as Kalman's wife. Her maiden name remains unknown.", "מלכה (Malca) גוטרמן היא כעת אמה של רחל, לפי שורת הקרבה בכתב יד שנקראת 'אמא' בדף 1997012 ולפי הערת משק הבית ליודנראט מאוקטובר 1940 ב־T64864, שמציינת אותה כאשתו של קלמן. שם הנעורים שלה עדיין לא ידוע."],
    ["Unnamed relatives from Tzvi's 2006 testimony are shown as labeled nodes, without invented names: Aharon's father and siblings in Piotrków (two brothers and a sister, one brother killed in the 1939 bombing, and that brother's widow), and Bela Malka's two sisters, brother and cousins in Lipno.", "קרובים חסרי שם מעדותו של צבי מ־2006 מוצגים כצמתים מסומנים, בלי שמות מומצאים: אביו של אהרן ואחיו בפיוטרקוב (שני אחים ואחות, אח אחד שנהרג בהפצצה ב־1939, ואלמנתו של אותו אח), ושתי אחיותיה, אחיה ובני דודיה של בלה מלכה בליפנו."],
    ["Unconfirmed leads stay off the confirmed tree, including Chaim and Esther Studinski in Holon, Hanna Studinski, and unlinked Lipno or Berlin candidates.", "כיוונים לא מאומתים נשארים מחוץ לעץ המאומת, כולל חיים ואסתר סטודינסקי בחולון, חנה סטודינסקי, ומועמדים לא מקושרים מליפנו או מברלין."],
    ["The tree title, branch colouring and filters, person details, and the Everyone at a glance table and counts now cover Goldblum, Guterman, Studinski and Gerber, in English and Hebrew, on desktop and mobile.", "כותרת העץ, צביעת הענפים והסינון, פרטי האנשים, וטבלת כולם במבט אחד והספירות מכסים עכשיו את גולדבלום, גוטרמן, סטודינסקי וגרבר, באנגלית ובעברית, במחשב ובטלפון."],
    ["In The two halves meet / שני החצאים נפגשים, the maternal and paternal grandparent couples now sit side by side as the same generation. Each couple leads down to its own children: Tzvi and Rachel to Bela and Avivit, and Gidon (b. 1929) and Rimona to Ofer. Avivit and Ofer then appear as Gidon's parents. Bela is not on that parent–child line.", "בשני החצאים נפגשים, זוגות הסבים מצד האם ומצד האב יושבים עכשיו זה לצד זה כאותו דור. כל זוג יורד אל ילדיו: צבי ורחל אל בלה ואביבית, וגדעון (יליד 1929) ורימונה אל עופר. אחר כך אביבית ועופר מופיעים כהוריו של גדעון. בלה אינה על קו ההורים־ילדים הזה."],
    ["On the Goldblum branch, unnamed collateral relatives from testimony are no longer placed in the vertical parent–child chain. Aharon's unnamed father sits with the grandparents; his siblings, the widow, and Bela Malka's Lipno relatives are a side grouping of the parents' generation. Every vertical connector is a parent-to-child step.", "בענף גולדבלום, קרובים צדדיים ללא שם מן העדות אינם מוצבים עוד בשרשרת האנכית של הורים וילדים. אביו חסר השם של אהרן יושב עם הסבים; אחיו, האלמנה וקרוביה של בלה מלכה בליפנו הם קיבוץ צדדי של דור ההורים. כל מחבר אנכי הוא צעד מהורה לילד."],
    ["Tzvi and Rachel's civil marriage is dated 26 March 1949 in Goslar, from written replies of 11 December 2026 from the Stadtarchiv Goslar and the Standesamt Goslar. The certificate itself has not been seen. Whether there was an earlier Jewish wedding, and its date, remains an open question. Contradictory statements that the marriage date was unknown have been corrected, including the timeline, Rachel's and Tzvi's chapters, and the tree.", "הנישואים האזרחיים של צבי ורחל מתוארכים ל־26 במרץ 1949 בגוסלר, לפי תשובות בכתב מ־11 בדצמבר 2026 מארכיון העיר גוסלר וממשרד הרישום בגוסלר. התעודה עצמה לא נראתה. השאלה אם הייתה חופה יהודית מוקדמת יותר, ומה היה תאריכה, נשארת פתוחה. תוקנו אמירות סותרות שלפיהן תאריך הנישואים לא היה ידוע, כולל בציר הזמן, בפרקים של רחל ושל צבי, ובעץ."],
    ["The Płocka Street map link now searches Józefa Piłsudskiego, Lipno, and the label says in both languages that prewar Płocka is Piłsudskiego today. The house number is unknown.", "קישור המפה לרחוב פלוצקה מחפש עכשיו את יוזף פילסודסקי בליפנו, והתווית אומרת בשתי השפות שרחוב פלוצקה שלפני המלחמה הוא היום פילסודסקי. מספר הבית לא ידוע."],
    ["Rachel's birth-date wording now notes that postwar records give 25 May 1923 and the February 1943 Środula list gives 25 May 1920. The conflict remains unresolved, as on Where sources differ.", "ניסוח תאריך הלידה של רחל מציין עכשיו שרישומים מאחרי המלחמה נותנים 25 במאי 1923 ורשימת שרדולה מפברואר 1943 נותנת 25 במאי 1920. הסתירה נשארת לא מוכרעת, כמו בהיכן המקורות חלוקים."],
    ["Malka Guterman remains Rachel's mother throughout; her maiden name is still unknown.", "מלכה גוטרמן נשארת אמה של רחל בכל האתר; שם הנעורים שלה עדיין לא ידוע."],
    ["On the Goldblum branch, Aharon's father stays above Aharon and the Hershkorn parents stay above Bela Malka, including when the layout stacks on a narrow screen.", "בענף גולדבלום, אביו של אהרן נשאר מעל אהרן והורי הרשקורן נשארים מעל בלה מלכה, גם כשהפריסה נערמת במסך צר."],
  ] },
  { v: "v5", date: ["21 Dec 2026", "21 בדצמבר 2026"], pr: 5, title: ["Map navigation and in-page section links", "ניווט למפה וקישורים לסעיפים בתוך הדפים"], items: [
    ["The Map / מפה link now opens the map on client-side navigation, without a manual refresh. The map remounts cleanly and resizes after the page change.", "הקישור Map / מפה פותח עכשיו את המפה בניווט בתוך האתר, בלי רענון ידני. המפה נטענת מחדש ומתאימה את גודלה אחרי מעבר הדף."],
    ["Internal links, including Open this chapter / לפרק הזה, now keep their section hash and scroll to the matching heading, below the sticky header.", "קישורים פנימיים, כולל Open this chapter / לפרק הזה, שומרים עכשיו את סימון הסעיף וגוללים לכותרת המתאימה, מתחת לכותרת העליונה הקבועה."],
    ["Chapter stops, document cards, and the main sections of the English and Hebrew pages now have stable ids, so a shared link can open the same section.", "לתחנות הפרקים, לכרטיסי המסמכים ולסעיפים הראשיים בדפים באנגלית ובעברית יש עכשיו מזהים קבועים, כך שקישור משותף יכול לפתוח את אותו סעיף."],
  ] },
  { v: "v4", date: ["21 Dec 2026", "21 בדצמבר 2026"], pr: 4, title: ["Visual redesign and mobile/desktop UX overhaul", "עיצוב מחודש ושיפור השימוש בטלפון ובמחשב"], items: [
    ["Bilingual visual-story redesign: the Deep Slate and Cool Stone palette, an editorial hero, a chapter guide, richer timeline cards with a wider English and Hebrew date column, a clearer family tree, and side-by-side scan and translation panels.", "עיצוב מחדש כסיפור חזותי דו־לשוני: פלטת צפחה עמוקה ואבן קרירה, פתיח עריכתי, מדריך פרקים, כרטיסי ציר זמן עשירים יותר עם עמודת תאריך רחבה יותר באנגלית ובעברית, עץ משפחה ברור יותר, ולוחות סריקה ותרגום זה לצד זה."],
    ["Taps answer where they happen. Family-tree details open in a panel at the tap, wartime stops and town stages expand in place, timeline events expand where they are tapped, and archival scans open in a zoomable viewer.", "הקשות עונות במקום שבו הן נעשות. פרטי עץ המשפחה נפתחים בחלון ליד ההקשה, תחנות המלחמה ושלבי העיר נפתחים במקום, אירועי ציר הזמן נפתחים במקום ההקשה, וסריקות ארכיוניות נפתחות בתצוגה עם הגדלה."],
    ["The route map opens with every station visible on OpenStreetMap. Tzvi’s route is numbered 1\u2060–\u20608 and Rachel’s route is numbered 1\u2060–\u20603; the shared stops Goslar and Israel are labeled 7·2 and 8·3. All / Tzvi / Rachel filters the map, Show all stations resets it, and towns and street addresses have Google Maps and Street View links.", "מפת המסלול נפתחת כשכל התחנות גלויות ב־OpenStreetMap. דרכו של צבי ממוספרת 1\u2060–\u20608 ודרכה של רחל ממוספרת 1\u2060–\u20603; התחנות המשותפות גוסלר וישראל מסומנות 7·2 ו־8·3. הסינון הכול / צבי / רחל מסנן את המפה, הצג את כל התחנות מאפס אותה, ולערים ולכתובות רחוב יש קישורים למפות Google ולתצוגת רחוב."],
    ["A top-level Documents & sources / מסמכים ומקורות entry opens a filterable library of all 28 archival scans, by person and by era, with Enlarge scan and Read translation. Rachel’s and Tzvi’s pages group the scans by era: wartime records from 1940\u2060–\u20601943, and post-war records from 1946\u2060–\u20601949.", "פריט ניווט ראשי, Documents & sources / מסמכים ומקורות, פותח ספרייה של כל 28 הסריקות הארכיוניות, עם סינון לפי אדם ולפי תקופה, והגדלת סריקה וקריאת תרגום. בדפים של רחל ושל צבי הסריקות מקובצות לפי תקופה: רישומי המלחמה מ־1940\u2060–\u20601943, ורישומים אחרי המלחמה מ־1946\u2060–\u20601949."],
  ] },
  { v: "v3", date: ["21 Dec 2026", "21 בדצמבר 2026"], pr: 3, title: ["Sosnowiec wartime records, 1940 letter translation, and a versions page", "רישומים מסוסנוביץ בזמן המלחמה, תרגום המכתב מ־1940, ודף גרסאות"], items: [
    ["New section ‘Wartime Sosnowiec records, 1940–1943’ under Rachel → Her family: the October 1940 Judenrat support request T64864 (home at Modrzejowska 31, Kalman’s shoe shop at Modrzejowska 29, his wife Malka and three minor children) and the February 1943 Środula ghetto transfer list no. 12 (all five moved to Stefana Okrzei 50), with a table of the five rows.", "מדור חדש ‘רישומים מסוסנוביץ בזמן המלחמה, 1940–1943’ תחת רחל ← משפחתה: בקשת התמיכה ליודנראט T64864 מאוקטובר 1940 (הבית במוג'ז'יובסקה 31, חנות הנעליים של קלמן במוג'ז'יובסקה 29, אשתו מלכה ושלושה ילדים קטינים) ורשימת ההעברה לגטו שרדולה מס' 12 מפברואר 1943 (חמשתם הועברו לסטפנה אוקז'יי 50), עם טבלה של חמש השורות."],
    ["Three scans added to Documents: the front of the 1940 support request (folio 211), its handwritten reverse (folio 212), and page 7 of the 1943 transfer list.", "שלוש סריקות נוספו למסמכים: חזית בקשת התמיכה מ־1940 (דף 211), הגב בכתב יד שלה (דף 212), ועמוד 7 של רשימת ההעברה מ־1943."],
    ["A translation of the 1940 letter, front and reverse, is given in English and in Hebrew on Rachel’s family page.", "תרגום המכתב מ־1940, החזית והגב, ניתן באנגלית ובעברית בדף משפחתה של רחל."],
    ["Where sources differ: new entries for Rachel’s birth year (1920 on the 1943 list, 1923 on her postwar cards) and for the birth dates and places of Kalman and Malka; the entries on Kalman’s death and on Malka’s relationship to Rachel now cite the new records. Nothing is resolved.", "היכן המקורות חלוקים: רשומות חדשות לשנת הלידה של רחל (1920 ברשימת 1943, 1923 בכרטיסים שלה מאחרי המלחמה) ולתאריכי ומקומות הלידה של קלמן ומלכה; הרשומות על מותו של קלמן ועל הקרבה בין מלכה לרחל מציינות כעת את הרישומים החדשים. דבר לא הוכרע."],
    ["This Versions page and the version link in the footer were added.", "נוספו דף הגרסאות הזה והקישור לגרסה בתחתית הדף."],
  ] },
  { v: "v2", date: ["10 Dec 2026", "10 בדצמבר 2026"], pr: 2, title: ["Tzvi's birth date: 23 September 1923", "תאריך הלידה של צבי: 23 בספטמבר 1923"], items: [
    ["Tzvi’s birth date is given as 23 September 1923 throughout, confirmed by the family, as he says in the transcript of his 2006 testimony. The earlier version gave 23 October 1923 from the Yad Vashem registration and catalogue; that date is still noted where the sources differ.", "תאריך הלידה של צבי מופיע בכל האתר כ־23 בספטמבר 1923, כפי שאישרה המשפחה וכפי שהוא אומר בתמלול עדותו מ־2006. בגרסה הקודמת הופיע 23 באוקטובר 1923 לפי רישום הניצולים וכרטיס הקטלוג ביד ושם; תאריך זה עדיין מצוין במקום שבו המקורות חלוקים."],
    ["The open question about his birthday was removed from the questions for the family.", "השאלה הפתוחה על יום הולדתו הוסרה מהשאלות למשפחה."],
  ] },
  { v: "v1", date: ["6 Dec 2026", "6 בדצמבר 2026"], pr: 1, title: ["Publish the bilingual Goldblum family history site", "פרסום האתר הדו־לשוני לתולדות משפחת גולדבלום"], items: [
    ["The bilingual English and Hebrew site for Tzvi Hirsh (Henek) Goldblum and Rachel Goldblum, née Guterman: home, Tzvi, Rachel, family tree, timeline, and sources with records, documents, where sources differ, and to do and questions.", "האתר הדו־לשוני, באנגלית ובעברית, על צבי הירש (הנק) גולדבלום ורחל גולדבלום לבית גוטרמן: בית, צבי, רחל, עץ המשפחה, ציר הזמן, ומקורות עם רישומים, מסמכים, היכן המקורות חלוקים, ומשימות ושאלות."],
    ["Archival scans from Yad Vashem and the Arolsen Archives, with a viewer to enlarge them.", "סריקות ארכיוניות מיד ושם ומארכיון ארולסן, עם תצוגה להגדלה."],
  ] },
];

const QUESTIONS: B[] = [
  ["Postwar records give Rachel's birthday as 25 May 1923; the February 1943 Środula list gives 25 May 1920. Does the family know which year is right? Where was she during the war: a camp, a ghetto or a hiding place?", "רישומים מאחרי המלחמה נותנים את יום הולדתה של רחל כ־25 במאי 1923; רשימת שרדולה מפברואר 1943 נותנת 25 במאי 1920. האם המשפחה יודעת איזו שנה נכונה? היכן הייתה במלחמה: מחנה, גטו או מסתור?"],
  ["Malka Guterman is now treated as Rachel's mother. Does the family know her maiden name, or whether she was born in Chrzanów (her page) or Będzin (the 1943 list)?", "מלכה גוטרמן נחשבת כעת לאמה של רחל. האם המשפחה יודעת את שם הנעורים שלה, או אם נולדה בחז'נוב (הדף שלה) או בבנדין (רשימת 1943)?"],
  ["Does the family know the names of Aharon's brothers and sister in Piotrków, or of Bela Malka's brother and sisters in Lipno? Tzvi's 2006 testimony names none of them.", "האם המשפחה יודעת את שמות אחיו ואחותו של אהרן בפיוטרקוב, או של אחיה ואחיותיה של בלה מלכה בליפנו? עדותו של צבי מ־2006 אינה נוקבת בשמותיהם."],
  ["Was Rimona also called Hanna? Are there siblings of Gidon (b. 1929) or of Rimona?", "האם רימונה נקראה גם חנה? האם היו אחים לגדעון (יליד 1929) או לרימונה?"],
  ["Kalman's page lists David (17) and Karola (11) as his children. Does the family remember them? Were they Rachel's full or half siblings, and were there others?", "בדף של קלמן רשומים דוד (17) וקרולה (11) כילדיו. האם המשפחה זוכרת אותם? האם היו אחים מלאים של רחל או אחים למחצה, והאם היו אחים נוספים?"],
  ["Where exactly did Rachel and Tzvi meet? The records place them in Goslar in 1946–47 and link them to the Belsen camp. Did the family's 'camp' mean Belsen, Goslar itself, or somewhere else? Their civil marriage was on 26 March 1949 in Goslar. Was there an earlier Jewish wedding, and if so, when?", "היכן בדיוק נפגשו רחל וצבי? הרישומים ממקמים אותם בגוסלר ב־1946–47 וקושרים אותם למחנה בלזן. האם 'המחנה' שבזיכרון המשפחה הוא בלזן, גוסלר עצמה או מקום אחר? נישואיהם האזרחיים היו ב־26 במרץ 1949 בגוסלר. האם הייתה חופה יהודית מוקדמת יותר, ואם כן, מתי?"],
  ["Bela (Bella-Malka) was born on 13 April 1947 in Goslar, per the Goslar list. Does that match the family's papers, such as her birth certificate?", "בלה (בלה-מלכה) נולדה ב־13 באפריל 1947 בגוסלר, לפי רשימת גוסלר. האם זה תואם את מסמכי המשפחה, למשל תעודת הלידה שלה?"],
  ["Who were Mania Guterman (b. 1920) and Bala Guterman (b. 1925, Sosnowiec), listed beside Rachel in Goslar? Sisters, cousins, or no relation?", "מי היו מניה גוטרמן (ילידת 1920) ובלה (Bala) גוטרמן (ילידת 1925, סוסנוביץ), שרשומות ליד רחל בגוסלר? אחיות, בנות דודה, או לא קרובות?"],
  ["Why is Henek at Mauerstr. 3 while Rachela and the baby are at Gundenstr. 1 on the 1947 list?", "מדוע הנק רשום ב־Mauerstr. 3, בעוד רחלה והתינוקת ב־Gundenstr. 1, ברשימה מ־1947?"],
  ["In the video Tzvi does not name his wife; he says she was from Sosnowiec and that he met her in Germany, in a hotel for freed prisoners, not a camp. Does the family know her family's story and the name of the town?", "בסרטון צבי אינו מזכיר את שם אשתו; הוא אומר שהייתה מסוסנוביץ ושהכיר אותה בגרמניה, במלון לאסירים משוחררים ולא במחנה. האם המשפחה מכירה את סיפור משפחתה ואת שם העיירה?"],
  ["What happened to Bolek? In the video Tzvi names Yosef as the brother who stayed with him until autumn 1944, and says nothing of Bolek after he left for Russia. Which is right: Auschwitz 1942 (his page) or killed in Russia (the memoir)?", "מה עלה בגורל בולק? בסרטון צבי מזכיר את יוסף כאח שנשאר איתו עד סתיו 1944, ואינו מספר על בולק אחרי שיצא לרוסיה. מה נכון: אושוויץ 1942 (דף העד) או נהרג ברוסיה (הזיכרונות)?"],
  ["Who was Shoshana? In the video Tzvi names five siblings and no Shoshana or twin. Does the family remember her, or could she be a cousin or a mis-recorded name?", "מי הייתה שושנה? בסרטון צבי מונה חמישה אחים ואינו מזכיר שושנה או תאומה. האם המשפחה זוכרת אותה, או שמא הייתה בת דודה או שם שנרשם בטעות?"],
  ["Why do the pages for Bolek and Yosef give Auschwitz when the memoir has them in Russia and Poland?", "מדוע בדפי העד של בולק ויוסף כתוב אושוויץ, כשבזיכרונות הם ברוסיה ובפולין?"],
  ["The civil marriage date is known from Goslar archive replies, but the certificate itself has not been seen. Did the family keep the marriage certificate, displaced-persons cards, or the 1949 immigration papers?", "תאריך הנישואים האזרחיים ידוע מתשובות ארכיון גוסלר, אבל התעודה עצמה לא נראתה. האם נשמרו במשפחה תעודת הנישואים, כרטיסי עקורים או מסמכי העלייה מ־1949?"],
  ["Tzvi probably died on 12 or 13 January 2007 and is buried in Netanya (BillionGraves). Does the family confirm the date and the cemetery? When did Rachel die, and where is she buried?", "צבי כנראה נפטר ב־12 או 13 בינואר 2007 ונקבר בנתניה (BillionGraves). האם המשפחה מאשרת את התאריך ואת בית העלמין? מתי נפטרה רחל, והיכן היא קבורה?"],
  ["Relatives' trees on MyHeritage name Abram Moszek Guterman and Liba Inowroclawski (née Guterman) as Rachel's brother and aunt or sister. Does the family recognise them?", "בעצי קרובים ב־MyHeritage מופיעים Abram Moszek Guterman ו־Liba Inowroclawski (לבית גוטרמן) כאחיה של רחל וכאחות או דודה שלה. האם המשפחה מכירה אותם?"],
  ["Does the family remember Tzvi using the name Henryk after the war?", "האם המשפחה זוכרת שצבי השתמש בשם הנריק אחרי המלחמה?"],
  ["Does the family know the story of Marcel, the French block elder who pulled Tzvi from the selection line in November 1944 (1:45:00)? Did Tzvi ever tell it, or speak of the brother taken away?", "האם המשפחה מכירה את סיפורו של מרסל, ראש הבלוק הצרפתי שמשך את צבי משורת הסלקציה בנובמבר 1944 (1:45:00)? האם צבי סיפר אותו אי פעם, או דיבר על האח שנלקח?"],
  ["In 2006 Tzvi names his mother as 'Beyla Feiga', while his pages and the family say Bela Malka. Did she have two names, such as a Yiddish and a Hebrew one?", "ב־2006 צבי מציין את אמו כ׳ביילה פייגה׳, ואילו דפי העד שלו והמשפחה אומרים בלה מלכה. האם היו לה שני שמות, למשל אחד ביידיש ואחד בעברית?"],
  ["Does the family remember Tzvi's years in Pardesiya and Netanya and his work at Bank Hapoalim? Which branch, and are there photos or papers from then?", "האם המשפחה זוכרת את שנות צבי בפרדסיה ובנתניה ואת עבודתו בבנק הפועלים? באיזה סניף, והאם יש תמונות או מסמכים מאותה תקופה?"],
];


function initialRoute() {
  if (typeof window === "undefined") {
    const injected = globalThis.__GOLD_ROUTE__;
    if (injected) return injected;
    return { lang: "en", explicit: true, tab: "home", tz: "life", ra: "about", so: "records" };
  }
  return parsePath(window.location.pathname);
}

export default function App() {
  const t = useGrokTheme();
  const narrow = useNarrow();
  const boot = initialRoute();
  const [lang, setLang] = useState<string>(boot.lang);
  const he = lang === "he";
  const x = (b: B): string => b[he ? 1 : 0];
  const both = (b: B): string => (he ? b[1] + " — " + b[0] : b[0] + " — " + b[1]);
  const [tab, setTab] = useState<Tab>(boot.tab);
  const [tz, setTz] = useState<string>(boot.tz);
  const [ra, setRa] = useState<string>(boot.ra);
  const [so, setSo] = useState<string>(boot.so);
  const [step, setStep] = useState<number>(0);
  const [stage, setStage] = useState<number>(0);
  const [mode, setMode] = useState<string>("fate");
  const [sel, setSel] = useState<string>("tzvi");
  const [side, setSide] = useState<string>("all");
  const [treeSide, setTreeSide] = useState<string>("all");
  const [who, setWho] = useState<string>("all");
  const [place, setPlace] = useState<string>("all");
  const [hist, setHist] = useState<boolean>(true);
  const [fam, setFam] = useState<string>("all");
  const [kind, setKind] = useState<string>("all");
  const [st, setSt] = useState<string>("all");
  const [zoom, setZoom] = useState<string>("");
  const [gal, setGal] = useState<string>("all");
  const [libWho, setLibWho] = useState<string>("all");
  const [libEra, setLibEra] = useState<string>("all");
  const [treeOpen, setTreeOpen] = useState<boolean>(false);
  const [portrait, setPortrait] = useState<boolean>(false);
  const [mapKey, setMapKey] = useState<string>("");
  const [openEvent, setOpenEvent] = useState<string>("");
  const [folio, setFolio] = useState<string>("zag-t64864");
  const [spreadPane, setSpreadPane] = useState<string>("scan");
  const lastY = useRef<number>(0);

  useEffect(() => {
    const d = document.documentElement;
    d.setAttribute("dir", he ? "rtl" : "ltr");
    d.setAttribute("lang", he ? "he" : "en");
  }, [he]);

  const [hash, setHash] = useState<string>(typeof window === "undefined" ? "" : currentHash());
  const navReady = useRef(false);
  const applyRoute = (next: { lang: string; tab: Tab; tz: string; ra: string; so: string }, nextHash = "") => {
    setLang(next.lang);
    setTab(next.tab);
    setTz(next.tz);
    setRa(next.ra);
    setSo(next.so);
    setHash(nextHash);
  };
  const goTo = (next: { tab?: Tab; tz?: string; ra?: string; so?: string; lang?: string; hash?: string }) => {
    const langNext = next.lang ?? lang;
    const tabNext = (next.tab ?? tab) as Tab;
    const tzNext = next.tz ?? (next.tab === "tzvi" ? "life" : tz);
    const raNext = next.ra ?? (next.tab === "rachel" ? "about" : ra);
    const soNext = next.so ?? (next.tab === "sources" ? "records" : so);
    const hashNext = next.hash ?? "";
    const url = buildPath({ lang: langNext, tab: tabNext, tz: tzNext, ra: raNext, so: soNext }, hashNext);
    const current = window.location.pathname + window.location.hash;
    if (current !== url) window.history.pushState(null, "", url);
    setLang(langNext);
    setTab(tabNext);
    setTz(tzNext);
    setRa(raNext);
    setSo(soNext);
    setHash(hashNext);
  };

  useEffect(() => {
    const url = buildPath({ lang, tab, tz, ra, so }, hash);
    const norm = (value: string) => value.replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
    const samePath = norm(window.location.pathname) === norm(url.split("#")[0]);
    const sameHash = currentHash() === hash;
    if (!navReady.current) {
      navReady.current = true;
      const live = currentHash();
      if (live && live !== hash) {
        setHash(live);
        return;
      }
      if (!samePath || !sameHash) window.history.replaceState(null, "", url);
    } else if (!samePath || !sameHash) {
      window.history.pushState(null, "", url);
    }
    try { localStorage.setItem("goldblum-lang", lang); } catch (e) { /* storage may be blocked */ }
    document.title = routeTitle({ tab }, he);
  }, [lang, tab, tz, ra, so, he, hash]);

  useEffect(() => {
    const syncFromLocation = () => {
      const next = parsePath(window.location.pathname);
      applyRoute(next, currentHash());
    };
    window.addEventListener("popstate", syncFromLocation);
    window.addEventListener("hashchange", syncFromLocation);
    return () => {
      window.removeEventListener("popstate", syncFromLocation);
      window.removeEventListener("hashchange", syncFromLocation);
    };
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || isModifiedClick(event)) return;
      const target = event.target as Element | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = internalUrl(link.getAttribute("href") || link.href);
      if (!url) return;
      const next = parsePath(url.pathname);
      const nextHash = decodeURIComponent((url.hash || "").replace(/^#/, ""));
      const samePage = parsePath(window.location.pathname);
      const sameRoute = samePage.lang === next.lang && samePage.tab === next.tab && samePage.tz === next.tz && samePage.ra === next.ra && samePage.so === next.so;
      event.preventDefault();
      if (sameRoute && nextHash === currentHash()) {
        setHash(nextHash);
        scheduleScroll(nextHash, { smooth: true });
        return;
      }
      goTo({ lang: next.lang, tab: next.tab, tz: next.tz, ra: next.ra, so: next.so, hash: nextHash });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lang, tab, tz, ra, so]);

  useEffect(() => {
    if (hash === "goslar" || hash === "germany") {
      const index = ROUTE.findIndex((stop) => stop.place === "germany");
      if (tab === "tzvi" && tz === "life" && index >= 0) setStep(index);
    } else {
      const index = ROUTE.findIndex((stop) => stop.place === hash);
      if (tab === "tzvi" && tz === "life" && index >= 0) setStep(index);
    }
    if (hash && PEOPLE.some((person) => person.id === hash) && tab === "tree") {
      setSel(hash);
      setTreeOpen(true);
    }
    return scheduleScroll(hash === "germany" ? "goslar" : hash);
  }, [tab, tz, ra, so, lang, hash]);

  const arrow = he ? "←" : "→";
  const dir = he ? "rtl" : "ltr";
  const links = (ls: Lk[]) => ls.map((l) => ({ title: x(l.t), site: x(l.s), href: l.href }));
  const go = (k: Tab, hash = "") => goTo({ tab: k, hash });
  const openTranslation = (id: string) => {
    setFolio(id);
    setSpreadPane("text");
    goTo({ tab: "sources", so: "docs", hash: "translation-spread" });
  };
  const srcLine = (ls: Lk[]) => ls.length === 0 ? (
    <div style={{ ...t.font.caption, color: t.text.tertiary, marginTop: 8 }}>{x(["Source: family account (Gidon Studinski, 5 Dec 2026)", "מקור: לפי המשפחה (גדעון, 5 בדצמבר 2026)"])}</div>
  ) : (
    <div style={{ ...t.font.caption, color: t.text.tertiary, marginTop: 8 }}>
      {x(["Sources: ", "מקורות: "])}
      {ls.map((l, j) => (
        <Fragment key={l.href + j}>
          {j > 0 ? " · " : ""}
          <a href={l.href} target="_blank" rel="noreferrer" style={{ color: t.text.accent }}>{x(l.k)}</a>
        </Fragment>
      ))}
    </div>
  );
  const ul = (items: B[]) => (
    <ul dir={dir} style={{ margin: "8px 0 0 0", paddingInlineStart: 20, paddingInlineEnd: 0, ...t.font.body2, color: t.text.primary }}>
      {items.map((i) => (<li key={i[0]} style={{ marginBottom: 5 }}>{x(i)}</li>))}
    </ul>
  );
  const keyItem = (label: string, col: string, hollow?: boolean, dashed?: boolean) => (
    <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 6, ...t.font.caption, color: t.text.secondary }}>
      <span style={{ width: 12, height: 12, borderRadius: 4, background: hollow ? "transparent" : col, border: `2px ${dashed ? "dashed" : "solid"} ${col}` }} />
      {label}
    </span>
  );

  const header = (
    <SiteHeader
      he={he}
      lang={lang}
      tab={tab}
      tabs={TABS.map((b) => ({ key: b.key, label: x(b.l) }))}
      onLang={(v: string) => goTo({ lang: v, tab, tz, ra, so, hash })}
      onTab={(k: Tab) => go(k)}
      hrefFor={(k: Tab) => buildPath({ lang, tab: k, tz: "life", ra: "about", so: "records" })}
    />
  );

  // ---------- Family tree ----------
  const PP = (id: string): Person => PEOPLE.find((p) => p.id === id) || PEOPLE[0];
  const colorOf = (p: Person): string => (mode === "fate" ? FATE_COL[p.fate] : mode === "evidence" ? EV_COL[p.ev] : BR_COL[p.branch]);
  const sp = PP(sel);
  const choosePerson = (id: string) => {
    setSel(id);
    setTreeOpen(true);
  };
  const card = (id: string, group: string, compact?: boolean) => {
    const p = PP(id);
    const col = colorOf(p);
    const on = sel === id && treeOpen;
    const dashed = p.ev === "possible" || !!p.unnamed;
    const fc = FATE_COL[p.fate];
    const hollow = p.fate === "unknown" || p.fate === "family";
    return (
      <button key={id} className="person-card" onClick={() => choosePerson(id)} aria-pressed={on} aria-expanded={on} dir={dir}
        style={{ display: "flex", gap: 8, alignItems: "flex-start", textAlign: "start", cursor: "pointer", font: "inherit", color: t.text.primary, background: col + (on ? "38" : "16"), border: `${on ? 2 : 1}px ${dashed ? "dashed" : "solid"} ${on ? col : col + "99"}`, borderInlineStart: `5px solid ${col}`, borderRadius: 12, padding: compact ? "7px 10px" : "9px 12px", minWidth: 0, flex: compact ? "1 1 128px" : "1 1 160px", maxWidth: 280, boxShadow: on ? `0 0 0 3px ${col}33` : "none", transition: t.motion.hover }}>
        <span title={x(FATE_L[p.fate])} style={{ flex: "0 0 auto", width: 9, height: 9, borderRadius: 999, background: hollow ? "transparent" : fc, border: `2px solid ${fc}`, marginTop: 6 }} />
        <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span style={{ ...t.font.body2, fontWeight: 600 }}>{x(p.n)}</span>
          <span style={{ ...t.font.caption, color: t.text.secondary }}>{x(p.line)}</span>
          <span className="hint">{x(["Details", "פרטים"])} <span className="chevron" aria-hidden="true">▾</span></span>
        </span>
      </button>
    );
  };
  const vline = <div className="tree-vline" aria-hidden="true" />;
  const row = (ids: string[], group: string, joiner?: B) => (
    <div className={joiner ? "tree-couple" : undefined} dir={dir} style={{ display: "flex", flexWrap: joiner ? "nowrap" : "wrap", gap: 8, justifyContent: "center", alignItems: "stretch" }}>
      {ids.map((id, i) => (
        <Fragment key={id}>
          {i > 0 && joiner ? <span className="tree-joiner" style={{ alignSelf: "center", ...t.font.caption, color: t.text.tertiary }}>{x(joiner)}</span> : null}
          {card(id, group)}
        </Fragment>
      ))}
    </div>
  );
  const peers = (items: { label: B; body: ReactNode }[]) => (
    <div className="tree-peers" dir={dir}>
      {items.map((item) => (
        <div key={item.label[0]} className="tree-peer">
          <div className="gen-label">{x(item.label)}</div>
          {item.body}
        </div>
      ))}
    </div>
  );
  const descend = (count: number) => (
    <div className="tree-descend" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <span key={i} className="tree-vline" />)}
    </div>
  );
  const kids = (ids: string[], group: string) => (
    <div dir={dir} style={{ borderTop: `2px solid ${t.border.strong}`, paddingTop: 12, display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>{ids.map((id) => card(id, group, true))}</div>
  );
  const panel = (title: B, sub: B, col: string, body: ReactNode) => (
    <div dir={dir} style={{ border: `1px solid ${t.border.default}`, borderTop: `4px solid ${col}`, borderRadius: 16, padding: 16, background: col + "0D", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 8, marginBottom: 14 }}>
        <span style={{ ...t.font.heading3, color: t.text.primary }}>{x(title)}</span>
        <span style={{ ...t.font.caption, color: t.text.tertiary }}>{x(sub)}</span>
      </div>
      {body}
    </div>
  );
  const legendItems: { l: B; col: string; hollow?: boolean; dashed?: boolean }[] =
    mode === "fate" ? [{ l: FATE_L.survived, col: C.survived }, { l: FATE_L.murdered, col: C.murdered }, { l: FATE_L.died, col: C.died }, { l: FATE_L.unknown, col: C.unknown, hollow: true }, { l: FATE_L.family, col: C.next }]
    : mode === "evidence" ? [{ l: ["Confirmed by a record", "מאומת ברישום"], col: C.confirmed }, { l: EV_LABEL.probable, col: C.probable }, { l: EV_LABEL.memoir, col: C.memoir }, { l: ["Possible or unnamed (dashed outline)", "אפשרי או ללא שם (מסגרת מקווקוות)"], col: C.possible, dashed: true }, { l: EV_LABEL.family, col: C.family }]
    : [{ l: BR_L.goldblum, col: C.goldblum }, { l: BR_L.hershkorn, col: C.hershkorn }, { l: BR_L.guterman, col: C.guterman }, { l: BR_L.studinski, col: C.studinski }, { l: BR_L.gerber, col: C.gerber }, { l: BR_L.next, col: C.next }];
  const onMaternal = (p: Person) => p.branch === "goldblum" || p.branch === "hershkorn" || p.branch === "guterman";
  const onPaternal = (p: Person) => p.branch === "studinski" || p.branch === "gerber";
  const matchSide = (p: Person, value: string) => value === "all" || (value === "goldblum" ? p.branch === "goldblum" || p.branch === "hershkorn" : value === "maternal" ? onMaternal(p) : value === "paternal" ? onPaternal(p) : p.branch === value);
  const listPeople = PEOPLE.filter((p) => matchSide(p, side));
  const sideCount = (value: string) => PEOPLE.filter((p) => matchSide(p, value)).length;
  const showBranch = (key: string) => treeSide === "all" || treeSide === key || (treeSide === "maternal" && (key === "goldblum" || key === "guterman")) || (treeSide === "paternal" && (key === "studinski" || key === "gerber")) || (treeSide === "join" && key === "join");
  const fateDot = (f: Fate) => <span style={{ width: 9, height: 9, borderRadius: 999, background: f === "unknown" || f === "family" ? "transparent" : FATE_COL[f], border: `2px solid ${FATE_COL[f]}`, display: "inline-block" }} />;

  // ---------- Timeline ----------
  const shown = EVENTS.filter((e) => (who === "all" || e.who.includes(who as Who)) && (place === "all" || e.pl.includes(place)) && (hist || !e.who.includes("history")));
  const routeStrip = (title: B, col: string, stops: { place: string; dates: B; col: string; phase: B }[]) => (
    <div dir={dir} style={{ border: `1px solid ${t.border.default}`, borderTop: `4px solid ${col}`, borderRadius: 16, padding: 16, background: col + "0D" }}>
      <div style={{ ...t.font.heading3, color: t.text.primary, marginBottom: 12 }}>{x(title)}</div>
      <div className="route-stack">
        {stops.map((s, i) => {
          const unknown = s.place === "unknown";
          const on = place === s.place;
          return (
            <div key={s.place + i} className="route-stop" data-open={on ? "true" : "false"}>
              <button className={unknown ? "static-card stop-toggle" : "place-chip stop-toggle"} onClick={() => (unknown ? undefined : setPlace(on ? "all" : s.place))} disabled={unknown} aria-pressed={on} aria-expanded={unknown ? undefined : on}
                style={{ color: t.text.primary }}>
                <span className="stop-index" style={{ background: unknown ? "transparent" : s.col, border: unknown ? `2px dashed ${s.col}` : "none", color: unknown ? t.text.primary : "#fff" }}>{i + 1}</span>
                <span style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1, textAlign: "start" }}>
                  <span style={{ ...t.font.body2, fontWeight: 600 }}>{unknown ? x(["Wartime path", "הדרך במלחמה"]) : x(PL(s.place))}</span>
                  <span style={{ ...t.font.caption, color: t.text.secondary }}>{x(s.phase) + " · " + x(s.dates)}</span>
                </span>
                {unknown ? null : <span className="tap-hint">{on ? x(["Clear filter", "ביטול הסינון"]) : x(["Filter timeline", "סינון ציר הזמן"])} <span className="chevron" aria-hidden="true">▾</span></span>}
              </button>
              {on ? (
                <div className="stop-body filter-status" role="status">
                  <span>{he ? `מסונן לפי ${x(PL(s.place))}: ${shown.length} אירועים.` : `Filtered to ${x(PL(s.place))}: ${shown.length} events.`}</span>
                  <Button label={x(["Clear place filter", "ביטול סינון המקום"])} onClick={() => setPlace("all")} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ---------- Sources ----------
  const recRows = RECS.filter((r) => (fam === "all" || r[1] === fam) && (kind === "all" || r[2] === kind) && (st === "all" || r[3] === st));
  const famCount = (f: Fam): number => RECS.filter((r) => r[1] === f).length;

  const sub = (v: string, set: (s: string) => void, opts: [string, B][], hrefForSub: (value: string) => string) => (
    <Segmented options={opts.map((o) => ({ value: o[0], label: x(o[1]), href: hrefForSub(o[0]) }))} value={v} onChange={(s: string) => { setHash(""); set(s); }} />
  );
  const s = ROUTE[step];
  const sg = STAGES[stage];

  // ---------- Documents ----------
  const docOf = (id: string): Doc | undefined => DOCS.find((d) => d.id === id);
  const docsFor = (pid: string): string[] => DOCS.filter((d) => d.who.includes(pid)).map((d) => d.id);
  const famCol = (f: Fam): string => (f === "guterman" ? C.guterman : C.goldblum);
  const openDoc = (id: string) => {
    if (!zoom) lastY.current = window.scrollY;
    setZoom(id);
  };
  const closeDoc = () => {
    setZoom("");
    const y = lastY.current;
    window.setTimeout(() => window.scrollTo({ top: y }), 60);
  };
  const thumbs = (ids: string[], small?: boolean) => {
    const ds = ids.map((i) => docOf(i)).filter((d): d is Doc => d !== undefined);
    if (ds.length === 0) return null;
    return (
      <div className={small ? "doc-grid compact" : "doc-grid"} dir={dir}>
        {ds.map((d) => {
          const meta = DOC_META[d.id];
          const col = famCol(d.fam);
          return (
            <article key={d.id} id={d.id} className="doc-card" style={{ borderTopColor: col }}>
              <button type="button" className="doc-thumb" onClick={() => openDoc(d.id)} aria-label={x(["Enlarge: ", "הגדלה: "]) + x(d.t)}>
                <Image src={d.src} alt={both(d.t)} ratio="4/5" fit="contain" />
              </button>
              {meta ? (
                <div className="doc-tags">
                  <span className="doc-badge">{x(meta.date)}</span>
                  <span className="doc-badge quiet">{x(meta.place)}</span>
                  <span className="doc-badge quiet">{x(meta.person)}</span>
                </div>
              ) : null}
              <h3>{x(d.short)}</h3>
              {meta ? <p>{x(meta.line)}</p> : <p>{x(d.t)}</p>}
              <div className="doc-actions">
                <button type="button" className="btn" onClick={() => openDoc(d.id)}>{x(["Enlarge scan", "הגדלת הסריקה"])}</button>
                {meta?.translation ? <button type="button" className="btn primary" onClick={() => openTranslation(d.id)}>{x(["Read translation", "קריאת התרגום"])}</button> : null}
              </div>
            </article>
          );
        })}
      </div>
    );
  };
  const docStrip = (title: B, ids: string[]) => (ids.length === 0 ? null : (
    <div dir={dir} className="doc-strip">
      <div className="doc-strip-head">
        <span>{x(title)}</span>
        <span>{x(["Select a scan to enlarge it", "בחרו סריקה כדי להגדיל אותה"])}</span>
      </div>
      {thumbs(ids)}
    </div>
  ));
  const browseDocs = (
    <a className="btn primary" href={buildPath({ lang, tab: "sources", tz: "life", ra: "about", so: "docs" }, "document-library")}>{x(["Browse all documents", "לכל המסמכים"])} {arrow}</a>
  );
  const libraryDocs = DOCS.filter((d) => {
    const meta = DOC_META[d.id];
    if (libEra !== "all" && meta?.era !== libEra) return false;
    if (libWho === "tzvi") return d.fam === "goldblum" || d.who.includes("tzvi");
    if (libWho === "rachel") return d.who.includes("rachel") || RACHEL_WARTIME.includes(d.id) || RACHEL_LATER.includes(d.id);
    if (libWho === "together") return d.who.includes("tzvi") && d.who.includes("rachel");
    return true;
  });
  const zd = zoom ? docOf(zoom) : undefined;
  const zi = zd ? DOCS.indexOf(zd) : -1;
  const letterTranslation = (
    <div>
      <p className="prose">{x(["The letter is in German. The translation below follows the front, folio 211, and the handwritten note on the reverse, folio 212. On the first scan, the left page is folio 210, a different applicant’s reverse; Kalma Guterman’s letter is the right page. On the second scan, the reverse of his letter is the left page; the right page is folio 213, a different applicant.", "המכתב כתוב בגרמנית. התרגום שלהלן עוקב אחר החזית, דף 211, ואחר ההערה בכתב יד בגב, דף 212. בסריקה הראשונה העמוד השמאלי הוא דף 210, גב הטופס של מבקש אחר; מכתבו של קלמה גוטרמן הוא העמוד הימני. בסריקה השנייה גב מכתבו הוא העמוד השמאלי; העמוד הימני הוא דף 213, מבקש אחר."])}</p>
      <p><strong>{x(["Front, folio 211", "חזית, דף 211"])}</strong></p>
      <p className="prose">{x(["Head of the Councils of Elders of the Jewish Religious Communities in Eastern Upper Silesia. Sosnowitz, Marktstrasse 12. Sosnowitz, date of postmark.", "ראש מועצות הזקנים של הקהילות היהודיות בשלזיה העילית המזרחית. סוסנוביץ, מרקטשטראסה 12. סוסנוביץ, תאריך חותמת הדואר."])}</p>
      <p className="prose">{x(["To: Treuhandstelle (Trusteeship Office) Sosnowitz.", "אל: לשכת הנאמנות (Treuhandstelle) סוסנוביץ."])}</p>
      <p className="prose">{x(["Pursuant to the decree of the Main Trusteeship Office East (Haupttreuhandstelle Ost), Trusteeship Office Katowice, dated 20 August 1940, B.I.351-1, we request that from the property held by you in trusteeship belonging to Mr. Kalma Guterman, residing at Sosnowitz, Modrowgasse 31 (location of property: shoe shop, Sosnowitz, Modrowgasse 29), you kindly transfer as soon as possible, according to the breakdown below, a monthly sum of 32 RM (corrected in red from 36 RM), totaling 160 RM (corrected in red from 180 RM), as support for the months of May–September 1940, to our account no. 7236 at the Commerz- und Privatbank, Sosnowitz branch.", "על סמך צו לשכת הנאמנות הראשית מזרח (Haupttreuhandstelle Ost), לשכת הנאמנות קטוביץ, מיום 20 באוגוסט 1940, B.I.351-1, אנו מבקשים כי מתוך הרכוש המנוהל על ידכם בנאמנות, השייך למר קלמא גוטרמן, המתגורר בסוסנוביץ, מודרובגאסה 31 (מיקום הרכוש: חנות נעליים, סוסנוביץ, מודרובגאסה 29), תעבירו בהקדם האפשרי, על פי הפירוט מטה, סכום חודשי של 32 רייכסמארק (תוקן באדום מ־36 רייכסמארק), ובסך הכול 160 רייכסמארק (תוקן באדום מ־180 רייכסמארק), כתמיכה עבור החודשים מאי–ספטמבר 1940, לחשבוננו מס' 7236 בבנק Commerz- und Privatbank, סניף סוסנוביץ."])}</p>
      <p className="prose">{x(["Signed: The Head of the Councils of Elders of the Jewish Religious Communities in Eastern Upper Silesia.", "חתום: ראש מועצות הזקנים של הקהילות היהודיות בשלזיה העילית המזרחית."])}</p>
      <p className="prose">{x(["The breakdown lists the couple or head of household at 18 RM, the children at 6 RM, and a rent allowance of 8 RM. The monthly total is corrected in red from 36 RM to 32 RM.", "בפירוט רשומים הזוג או ראש משק הבית ב־18 רייכסמארק, הילדים ב־6 רייכסמארק, וקצבת שכר דירה של 8 רייכסמארק. הסכום החודשי תוקן באדום מ־36 ל־32 רייכסמארק."])}</p>
      <p><strong>{x(["Reverse, folio 212", "גב, דף 212"])}</strong></p>
      <p className="prose">{x(["Handwritten note on the reverse, 7 October 1940: “In the applicant’s household live his wife Malka Guterman (18 RM) and 3 minor children aged 12, 17, and 19 (6 RM). Housing allowance (8 RM).” Total: 32 RM a month.", "הערה בכתב יד בגב הדף, 7 באוקטובר 1940: ״במשק הבית של המבקש מתגוררים אשתו מלכה גוטרמן (18 רייכסמארק) ו־3 ילדים קטינים בגילאי 12, 17 ו־19 (6 רייכסמארק). קצבת דיור (8 רייכסמארק).״ סה״כ: 32 רייכסמארק לחודש."])}</p>
    </div>
  );
  const listNote = (
    <div>
      <p className="prose">{x(["February 1943: Środula ghetto transfer list no. 12 (moves of 25–28 Feb 1943, dated Sosnowitz, 18 March 1943), rows 149–153, lists all five together. They were moved from Modrzejowska 31 to Stefana Okrzei 50 (Zeilenweg 50) in the Środula ghetto. The surname is typed Gutterman, one of the spellings the family remembers.", "פברואר 1943: רשימת ההעברה מס' 12 לגטו שרדולה (העברות של 25–28 בפברואר 1943, מתוארכת סוסנוביץ, 18 במרץ 1943), שורות 149–153, מונה את חמשתם יחד. הם הועברו מרחוב מוג'ז'יובסקה 31 לרחוב סטפנה אוקז'יי 50 (Zeilenweg 50) בגטו שרדולה. שם המשפחה מוקלד Gutterman, אחד האיותים הזכורים במשפחה."])}</p>
    </div>
  );
  const viewer = zd ? (
    <Lightbox
      title={x(zd.t)}
      kicker={x(zd.kind) + " · " + x(zd.by)}
      caption={x(zd.cap)}
      src={zd.src}
      alt={both(zd.t)}
      ratio={zd.ratio}
      sourceHref={zd.href}
      sourceLabel={x(zd.lt)}
      sourceSite={x(zd.site)}
      onClose={closeDoc}
      onPrev={zi > 0 ? () => setZoom(DOCS[zi - 1].id) : undefined}
      onNext={zi < DOCS.length - 1 ? () => setZoom(DOCS[zi + 1].id) : undefined}
      translation={zd.id === "zag-t64864" || zd.id === "zag-t64864-rev" ? letterTranslation : zd.id === "zag-srodula-12" ? listNote : undefined}
      labels={{
        close: x(["Close", "סגירה"]),
        prev: x(["Previous", "הקודם"]),
        next: x(["Next", "הבא"]),
        download: x(["Download the original scan", "הורדת הסריקה המקורית"]),
        dialog: x(["Document", "מסמך"]),
        zoomIn: x(["Zoom in", "הגדלה"]),
        zoomOut: x(["Zoom out", "הקטנה"]),
        zoomReset: x(["Reset zoom", "איפוס הגודל"]),
        scan: x(["Scan", "סריקה"]),
        translation: x(["Translation", "תרגום"]),
      }}
    />
  ) : portrait ? (
    <Lightbox
      title={x(["Tzvi Goldblum, from his Yad Vashem video testimony, 31 May 2006", "צבי גולדבלום, מתוך עדות הווידאו שלו ביד ושם, 31 במאי 2006"])}
      kicker={x(["Portrait", "דיוקן"])}
      caption={x(["Tzvi Goldblum, from his Yad Vashem video testimony, 31 May 2006", "צבי גולדבלום, מתוך עדות הווידאו שלו ביד ושם, 31 במאי 2006"])}
      src="asset:tzvi-portrait.jpg"
      alt={both(["Tzvi Goldblum, from his Yad Vashem video testimony, 31 May 2006", "צבי גולדבלום, מתוך עדות הווידאו שלו ביד ושם, 31 במאי 2006"])}
      ratio="11/14"
      onClose={() => setPortrait(false)}
      labels={{
        close: x(["Close", "סגירה"]),
        prev: x(["Previous", "הקודם"]),
        next: x(["Next", "הבא"]),
        download: x(["Download the original scan", "הורדת הסריקה המקורית"]),
        dialog: x(["Portrait", "דיוקן"]),
        zoomIn: x(["Zoom in", "הגדלה"]),
        zoomOut: x(["Zoom out", "הקטנה"]),
        zoomReset: x(["Reset zoom", "איפוס הגודל"]),
      }}
    />
  ) : null;
  const galDocs = DOCS.filter((d) => galMatch(d, gal));
  const mapCopy: Record<string, { dates: B; text: B; tab: Tab; tz?: string; ra?: string; hash: string }> = {
    lipno: { dates: ["1923–1939", "1923–1939"], text: ["Born on 23 September 1923 to Aharon Eliahu and Bela Malka Goldblum.", "נולד ב־23 בספטמבר 1923 לאהרן אליהו ולבלה מלכה גולדבלום."], tab: "tzvi", tz: "life", hash: "lipno" },
    piotrkow: { dates: ["Late 1939–summer 1943", "סוף 1939 – קיץ 1943"], text: ["The family went to Piotrków, where his father's family lived, and lived in the ghetto with relatives.", "המשפחה עברה לפיוטרקוב, שם גרה משפחת אביו, וחיה בגטו עם קרובים."], tab: "tzvi", tz: "life", hash: "piotrkow" },
    sosnowiec: { dates: ["Before the war–1943", "לפני המלחמה–1943"], text: ["Rachel's hometown. The 1940 Judenrat letter and the 1943 Środula list place her household there. Her own wartime path is not yet known.", "עיר הולדתה של רחל. מכתב היודנראט מ־1940 ורשימת שרדולה מ־1943 ממקמים שם את משק ביתה. דרכה שלה במלחמה עדיין אינה ידועה."], tab: "rachel", ra: "about", hash: "sosnowiec" },
    ostrowiec: { dates: ["Summer 1943–summer 1944", "קיץ 1943 – קיץ 1944"], text: ["Forced labour at the Goering railroad car factory.", "עבודת כפייה במפעל קרונות הרכבת של גרינג."], tab: "tzvi", tz: "life", hash: "ostrowiec" },
    auschwitz: { dates: ["Summer 1944–Jan 1945", "קיץ 1944 – ינואר 1945"], text: ["Forced labour at Buna.", "עבודת כפייה בבונה."], tab: "tzvi", tz: "life", hash: "auschwitz" },
    buchenwald: { dates: ["Jan–Feb 1945", "ינואר–פברואר 1945"], text: ["Evacuated in January 1945, on foot and then in open wagons from Gleiwitz through Czechoslovakia.", "פונה בינואר 1945, ברגל ואחר כך בקרונות פתוחים מגלייביץ דרך צ'כוסלובקיה."], tab: "tzvi", tz: "life", hash: "buchenwald" },
    nordhausen: { dates: ["Spring 1945–28 Apr 1945", "אביב 1945 – 28 באפריל 1945"], text: ["Liberated by the US Army; his registration and the video (2:19:00) give 28 April 1945, while US sources date the liberation of Dora and Nordhausen to 11 April.", "שוחרר בידי הצבא האמריקאי; ברישום שלו ובסרטון (2:19:00) מופיע 28 באפריל 1945, ואילו מקורות אמריקאיים מתארכים את שחרור דורה ונורדהאוזן ל־11 באפריל."], tab: "tzvi", tz: "life", hash: "nordhausen" },
    goslar: { dates: ["1946–1947", "1946–1947"], text: ["The family lived in Goslar, in the British zone of Germany. Bela (Bella-Malka) was born there on 13 April 1947.", "המשפחה גרה בגוסלר, באזור הבריטי בגרמניה. בלה (בלה-מלכה) נולדה שם ב־13 באפריל 1947."], tab: "tzvi", tz: "life", hash: "goslar" },
    israel: { dates: ["From 1949", "מ־1949"], text: ["Came to Israel in 1949 with his wife and daughter, who by the family account was Bela.", "עלה לישראל ב־1949 עם אשתו ובתו, שלפי המשפחה הייתה בלה."], tab: "tzvi", tz: "life", hash: "israel" },
  };
  const mapPlace = mapCopy[mapKey] || mapCopy.lipno;
  const mapChapterHref = buildPath({ lang, tab: mapPlace.tab, tz: mapPlace.tz || "life", ra: mapPlace.ra || "about", so: "records" }, mapPlace.hash);
  const mapStory = mapKey ? (
    <div>
      <p className="kicker">{x(mapPlace.dates)}</p>
      <h3>{mapKey === "goslar" ? x(["Goslar", "גוסלר"]) : x(PL(mapKey))}</h3>
      <p>{x(mapPlace.text)}</p>
      <a className="btn primary" href={mapChapterHref}>{x(["Open this chapter", "לפרק הזה"])}</a>
    </div>
  ) : null;
  const spreadDocs = ["zag-t64864", "zag-t64864-rev", "zag-srodula-12"].map((id) => {
    const doc = DOCS.find((d) => d.id === id)!;
    return { id: doc.id, src: doc.src, title: x(doc.t), short: x(doc.short), by: x(doc.by), caption: x(doc.cap) };
  });
  const spreadTranslation = folio === "zag-srodula-12" ? listNote : letterTranslation;
  const personDetail = (
    <div className="inline-detail" id="person-detail">
      <h3>{x(sp.n)}</h3>
      <Properties items={[
        { label: x(["Relationship", "קרבה"]), value: x(sp.role) },
        ...(sp.heb && !he ? [{ label: "Hebrew", value: <span dir="rtl" lang="he">{sp.n[1]}</span> }] : []),
        { label: x(["Family branch", "ענף"]), value: x(BR_L[sp.branch]) },
        { label: x(["Fate", "גורל"]), value: <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>{fateDot(sp.fate)}{x(sp.ft)}</span> },
        { label: x(["Evidence", "ראיות"]), value: <Badge he={he} ev={sp.ev} /> },
      ]} />
      {sp.unnamed ? <Callout lead={x(["Unnamed", "ללא שם"])}>{x(["This relative is recorded from Tzvi's 2006 testimony. No name is given in that source, and none is invented here.", "הקרוב הזה מתועד מעדותו של צבי מ־2006. במקור זה לא נמסר שם, ולא הומצא כאן שם."])}</Callout> : null}
      <BulletList items={sp.facts.map((f) => x(f))} />
      {sp.facts.some((f) => f[0].includes("Płocka")) ? <MapLinks he={he} places={[...PLACE_LINKS.lipno, ...PLACE_LINKS.plocka]} /> : null}
      {docStrip(["Documents", "מסמכים"], docsFor(sp.id))}
      {sp.recs.length ? <LinkCards links={links(sp.recs)} /> : null}
      {sp.tab ? <div><a className="btn" href={buildPath({ lang, tab: sp.tab, tz: "life", ra: "about", so: "records" }, sp.id)}>{x(["Open their tab", "ללשונית שלהם"])}</a></div> : null}
    </div>
  );
  return (
    <LangContext.Provider value={{ he }}>
    <Page title="The Goldblum family: Tzvi and Rachel · משפחת גולדבלום: צבי ורחל" hideMast={tab === "home"} summary={x(["Gidon's maternal grandparents, Holocaust survivors Tzvi Hirsh (Henek) Goldblum of Lipno and Rachel Goldblum, née Guterman, of Sosnowiec. Every fact links to its source and says how sure it is.", "סבו וסבתו של גדעון מצד אמו, ניצולי השואה צבי הירש (הנק) גולדבלום מליפנו ורחל גולדבלום לבית גוטרמן מסוסנוביץ. כל עובדה מקושרת למקור שלה ומציינת את מידת הוודאות."])} top={header}>
      {viewer}

      {tab === "home" ? (
        <Fragment>
          <section className="hero">
            <div>
              <p className="hero-kicker">{x(["A family history", "היסטוריה משפחתית"])}</p>
              <h1 className="hero-title">{x(["Tzvi and Rachel Goldblum", "צבי ורחל גולדבלום"])}</h1>
              <p className="hero-sub">{x(["Gidon's maternal grandparents, Holocaust survivors Tzvi Hirsh (Henek) Goldblum of Lipno and Rachel Goldblum, née Guterman, of Sosnowiec. Every fact links to its source and says how sure it is.", "סבו וסבתו של גדעון מצד אמו, ניצולי השואה צבי הירש (הנק) גולדבלום מליפנו ורחל גולדבלום לבית גוטרמן מסוסנוביץ. כל עובדה מקושרת למקור שלה ומציינת את מידת הוודאות."])}</p>
              <div className="hero-actions">
                <a className="btn primary" href={buildPath({ lang, tab: "timeline", tz: "life", ra: "about", so: "records" }, "timeline")}>{x(["Follow the route", "למסלול"])}</a>
                <a className="btn" href={buildPath({ lang, tab: "tzvi", tz: "life", ra: "about", so: "records" })}>{x(["Tzvi's story", "סיפורו של צבי"])}</a>
                <a className="btn" href={buildPath({ lang, tab: "rachel", tz: "life", ra: "about", so: "records" })}>{x(["Rachel's story", "סיפורה של רחל"])}</a>
                <a className="btn" href={buildPath({ lang, tab: "sources", tz: "life", ra: "about", so: "docs" }, "document-library")}>{x(["Browse all documents", "לכל המסמכים"])} {arrow}</a>
              </div>
            </div>
            <HeroPortrait he={he} onOpen={() => setPortrait(true)} />
          </section>
          <nav className="chapter-guide" aria-label={x(["Chapters", "פרקים"])}>
            {([
              ["01", ["Lipno and Sosnowiec", "ליפנו וסוסנוביץ"], ["Two families, two towns, before the war.", "שתי משפחות, שתי ערים, לפני המלחמה."], "tzvi", "life", "about", "lipno"],
              ["02", ["Wartime and ghettos", "המלחמה והגטאות"], ["Piotrków, Ostrowiec, the camps, and Sosnowiec in the war.", "פיוטרקוב, אוסטרובייץ, המחנות, וסוסנוביץ במלחמה."], "timeline", "life", "about", "timeline"],
              ["03", ["Goslar and rebuilding", "גוסלר והשיקום"], ["After the war in Goslar, and Bela born in 1947.", "אחרי המלחמה בגוסלר, ובלה שנולדה ב־1947."], "tzvi", "life", "about", "goslar"],
              ["04", ["Israel and legacy", "ישראל והמורשת"], ["Aliyah in 1949, and the records the family kept.", "העלייה ב־1949, והרישומים ששמרה המשפחה."], "tree", "life", "about", "family-tree"],
            ] as [string, B, B, Tab, string, string, string][]).map(([num, title, line, target, tzTarget, raTarget, hashTarget]) => (
              <a key={num} className="chapter-card" href={buildPath({ lang, tab: target, tz: tzTarget, ra: raTarget, so: "records" }, hashTarget)}>
                <span className="chapter-num">{num}</span>
                <strong>{x(title)}</strong>
                <span>{x(line)}</span>
              </a>
            ))}
          </nav>
          <div className="pull">
            <blockquote>{x(QUOTES[0])}</blockquote>
            <cite>{x(["Tzvi Goldblum, Chapters of Horror, Sefer Lipno (1988)", "צבי גולדבלום, 'פרקי אימה', ספר ליפנו (1988)"])}</cite>
          </div>
          <Section id="route-map" heading={x(["The route", "המסלול"])} caption={x(["The map opens on every station. Choose a station to zoom in, or show all stations again.", "המפה נפתחת על כל התחנות. בחרו תחנה כדי להתקרב, או הציגו שוב את כל התחנות."])}>
            <RouteMap he={he} selected={mapKey} onSelect={(key: string) => setMapKey(key)} story={mapStory} />
          </Section>
          <Section id="grandparents" heading={x(["Our grandparents", "סבא וסבתא"])}>
            <div dir={dir} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
              {([
                { k: "tzvi" as Tab, col: C.goldblum, tag: ["Grandfather", "סבא"] as B, n: ["Tzvi Hirsh (Henek) Goldblum", "צבי הירש (הנק) גולדבלום"] as B, sv: ["Survived", "שרד"] as B, lines: [["Born 23 Sep 1923 in Lipno, Poland.", "נולד ב־23 בספטמבר 1923 בליפנו, פולין."], ["Piotrków ghetto, Ostrowiec, Auschwitz-Birkenau, Buchenwald, Nordhausen.", "גטו פיוטרקוב, אוסטרובייץ, אושוויץ-בירקנאו, בוכנוולד, נורדהאוזן."], ["Liberated 28 Apr 1945; to Israel in 1949.", "שוחרר ב־28 באפריל 1945; עלה לישראל ב־1949."]] as B[] },
                { k: "rachel" as Tab, col: C.guterman, tag: ["Grandmother", "סבתא"] as B, n: ["Rachel Goldblum, née Guterman", "רחל גולדבלום לבית גוטרמן"] as B, sv: ["Survived", "שרדה"] as B, lines: [["From Sosnowiec; daughter of Kalman Guterman, a shoe merchant.", "מסוסנוביץ; בתו של קלמן גוטרמן, סוחר נעליים."], ["Her wartime path is not yet known.", "דרכה בשנות המלחמה עדיין אינה ידועה."], ["Civil marriage to Tzvi on 26 March 1949 in Goslar; to Israel in 1949.", "נישואים אזרחיים לצבי ב־26 במרץ 1949 בגוסלר; עלתה לישראל ב־1949."]] as B[] },
              ]).map((h) => (
                <a key={h.k} href={buildPath({ lang, tab: h.k, tz: "life", ra: "about", so: "records" })} onClick={(e) => { e.preventDefault(); go(h.k); }} dir={dir} style={{ display: "block", textAlign: "start", font: "inherit", cursor: "pointer", textDecoration: "none", color: t.text.primary, border: `1px solid ${t.border.default}`, borderInlineStart: `6px solid ${h.col}`, borderRadius: 16, padding: "16px 18px", background: h.col + "12", minWidth: 0 }}>
                  {h.k === "tzvi" ? <button type="button" className="portrait-btn" style={{ width: 96, marginBottom: 10 }} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setPortrait(true); }} aria-label={x(["Enlarge portrait", "הגדלת הדיוקן"])}><Image src="asset:tzvi-portrait.jpg" alt={both(["Tzvi Goldblum, from his Yad Vashem video testimony, 31 May 2006", "צבי גולדבלום, מתוך עדות הווידאו שלו ביד ושם, 31 במאי 2006"])} ratio="11/14" fit="contain" /><span className="tap-hint">{x(["Enlarge", "הגדלה"])}</span></button> : null}
                  <div style={{ ...t.font.caption, color: t.text.tertiary }}>{x(h.tag)}</div>
                  <div style={{ ...t.font.heading3, marginTop: 2 }}>{x(h.n)}</div>
                  {ul(h.lines)}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10, alignItems: "center" }}>
                    <Pill col={C.survived} label={x(h.sv)} />
                    <span style={{ ...t.font.label, color: t.text.accent }}>{x(["Read more ", "לקריאה נוספת "]) + arrow}</span>
                  </div>
                </a>
              ))}
            </div>
            <Text>{x(["After the war they lived in Goslar, in the British zone of Germany; the family remembers meeting in a refugee (DP) camp. Their first daughter, Bela (Bella-Malka), was born in Goslar on 13 April 1947. They had a civil marriage in Goslar on 26 March 1949, and came to Israel with Bela later that year. Their second daughter, Avivit, Gidon's mother, was born in Israel in 1956 (family account). By 1988 there were six grandchildren.", "אחרי המלחמה גרו בגוסלר, באזור הבריטי בגרמניה; במשפחה זוכרים שנפגשו במחנה עקורים. בתם הבכורה, בלה (בלה-מלכה), נולדה בגוסלר ב־13 באפריל 1947. נישאו בנישואים אזרחיים בגוסלר ב־26 במרץ 1949, ועלו לישראל עם בלה בהמשך אותה שנה. בתם השנייה, אביבית, אמו של גדעון, נולדה בישראל ב־1956 (לפי המשפחה). עד 1988 נולדו שישה נכדים."])}</Text>
          </Section>

          <Section id="in-memory" heading={x(["In memory", "לזכרם"])} caption={x(["Family members murdered in the Holocaust, from the Pages of Testimony Tzvi and Rachel filed.", "בני משפחה שנרצחו בשואה, לפי דפי העד שמילאו צבי ורחל."])}>
            <div dir={dir} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {MEMORY.map((m) => (
                <div key={m.n[0]} className="static-card" style={{ flex: "1 1 200px", minWidth: 0, border: `1px ${m.possible ? "dashed" : "solid"} ${t.border.default}`, borderInlineStart: `4px solid ${m.side === "g" ? C.goldblum : C.guterman}`, borderRadius: 10, padding: "8px 12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: C.murdered, flex: "0 0 auto" }} />
                    <span style={{ ...t.font.body2, fontWeight: 600, color: t.text.primary }}>{x(m.n)}</span>
                  </div>
                  <div style={{ ...t.font.caption, color: t.text.secondary }}>{x(m.r) + " · " + x(m.f)}</div>
                </div>
              ))}
            </div>
          </Section>

          <Section id="explore" heading={x(["Explore", "מה יש כאן"])}>
            <div dir={dir} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              {([
                ["tzvi", ["His life, an interactive wartime route, the 2006 video testimony and his 1988 memoir in his own words.", "חייו, מסלול המלחמה האינטראקטיבי, עדות הווידאו מ־2006 וזיכרונותיו מ־1988 במילותיו שלו."]],
                ["rachel", ["Her Guterman family in Sosnowiec, what is known and not yet known, and the town's wartime history.", "משפחת גוטרמן בסוסנוביץ, מה ידוע ומה עדיין לא, ותולדות העיר במלחמה."]],
                ["tree", ["Maternal Goldblum and Guterman, and paternal Studinski and Gerber, in one interactive tree. Colour it by fate, evidence or branch; select anyone for their details.", "גולדבלום וגוטרמן מצד האם, וסטודינסקי וגרבר מצד האב, בעץ אינטראקטיבי אחד. צבעו לפי גורל, ראיות או ענף; בחרו אדם כדי לראות את פרטיו."]],
                ["timeline", ["53 events from 1887 to 2007 and both wartime routes, filterable by person and place.", "53 אירועים מ־1887 עד 2007 ושני מסלולי המלחמה, עם סינון לפי אדם ומקום."]],
                ["sources", ["Every scan, with filters by person and era, plus where the sources differ and questions still open.", "כל סריקה, עם סינון לפי אדם ותקופה, וגם היכן המקורות חלוקים ושאלות שעדיין פתוחות."]],
              ] as [Tab, B][]).map(([k, txt]) => {
                const tb = TABS.find((q) => q.key === k) || TABS[0];
                return (
                  <a key={k} href={buildPath({ lang, tab: k, tz: "life", ra: "about", so: "records" })} onClick={(e) => { e.preventDefault(); go(k); }} dir={dir} style={{ display: "flex", flexDirection: "column", gap: 6, textAlign: "start", font: "inherit", cursor: "pointer", textDecoration: "none", color: t.text.primary, border: `1px solid ${t.border.default}`, borderTop: `5px solid ${tb.col}`, borderRadius: 14, padding: "14px 16px", background: tb.col + "0D", minWidth: 0 }}>
                    <span style={{ ...t.font.body1, fontWeight: 600 }}>{x(tb.l)}</span>
                    <span style={{ ...t.font.body2, color: t.text.secondary }}>{x(txt)}</span>
                    <span style={{ ...t.font.label, color: t.text.accent }}>{x(["Open ", "פתיחה "]) + arrow}</span>
                  </a>
                );
              })}
            </div>
          </Section>

          <div className="pull">
            <blockquote>{x(QUOTES[2])}</blockquote>
            <cite>{x(["Tzvi Goldblum, Chapters of Horror, Sefer Lipno (1988)", "צבי גולדבלום, 'פרקי אימה', ספר ליפנו (1988)"])}</cite>
          </div>
          <FamilyPhotos />
          <Section id="colour-key" heading={x(["Colour key", "מקרא צבעים"])}>
            <div dir={dir} style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                <span style={{ ...t.font.label, color: t.text.primary, minWidth: 80 }}>{x(["Family", "משפחה"])}</span>
                {keyItem(x(["Goldblum", "גולדבלום"]), C.goldblum)}{keyItem(x(["Hershkorn", "הרשקורן"]), C.hershkorn)}{keyItem(x(["Guterman", "גוטרמן"]), C.guterman)}{keyItem(x(FATE_L.family), C.next)}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                <span style={{ ...t.font.label, color: t.text.primary, minWidth: 80 }}>{x(["Fate", "גורל"])}</span>
                {keyItem(x(FATE_L.survived), C.survived)}{keyItem(x(FATE_L.murdered), C.murdered)}{keyItem(x(["Not recorded", "לא מתועד"]), C.unknown, true)}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                <span style={{ ...t.font.label, color: t.text.primary, minWidth: 80 }}>{x(["Evidence", "ראיות"])}</span>
                {keyItem(x(EV_LABEL.confirmed), C.confirmed)}{keyItem(x(EV_LABEL.probable), C.probable)}{keyItem(x(EV_LABEL.memoir), C.memoir)}{keyItem(x(EV_LABEL.possible), C.possible, true, true)}{keyItem(x(EV_LABEL.pending), C.pending, true, true)}{keyItem(x(EV_LABEL.family), C.family)}{keyItem(x(EV_LABEL.context), C.context)}
              </div>
            </div>
            <Text>{x(["Yad Vashem pages block automated reading, so their details were read in a browser session and relayed; everything else was read directly. Last updated 5 Dec 2026 (Asia/Jerusalem).", "אתרי יד ושם חוסמים קריאה אוטומטית, ולכן פרטיהם נקראו בדפדפן והועברו; כל השאר נקרא ישירות. עודכן לאחרונה: 5 בדצמבר 2026 (שעון ישראל)."])}</Text>
          </Section>
        </Fragment>
      ) : null}

      {tab === "tzvi" ? (
        <Fragment>
          {sub(tz, setTz, [["life", ["Life & route", "חיים ומסלול"]], ["words", ["Testimony & memoir", "עדות וזיכרונות"]], ["family", ["Family & records", "משפחה ורישומים"]]], (value) => buildPath({ lang, tab: "tzvi", tz: value, ra: "about", so: "records" }))}
          {tz === "life" ? (
            <Fragment>
              <Section id="tzvi" heading={x(["Tzvi Hirsh (Henek) Goldblum", "צבי הירש (הנק) גולדבלום"])}>
                <div dir={dir} style={{ border: `1px solid ${t.border.default}`, borderInlineStart: `6px solid ${C.goldblum}`, borderRadius: 16, padding: "18px 20px", background: C.goldblum + "12", display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
                  <div style={{ flex: "0 0 150px", maxWidth: "100%" }}>
                    <button type="button" className="portrait-btn" onClick={() => setPortrait(true)} aria-label={x(["Enlarge portrait", "הגדלת הדיוקן"])}>
                      <Image src="asset:tzvi-portrait.jpg" alt={both(["Tzvi Goldblum, from his Yad Vashem video testimony, 31 May 2006", "צבי גולדבלום, מתוך עדות הווידאו שלו ביד ושם, 31 במאי 2006"])} ratio="11/14" fit="contain" />
                      <span className="tap-hint">{x(["Enlarge portrait", "הגדלת הדיוקן"])}</span>
                    </button>
                    <div style={{ ...t.font.caption, color: t.text.tertiary, marginTop: 6 }}>{x(["Tzvi Goldblum, from his Yad Vashem video testimony, 31 May 2006", "צבי גולדבלום, מתוך עדות הווידאו שלו ביד ושם, 31 במאי 2006"])}</div>
                  </div>
                  <div style={{ flex: "1 1 280px", minWidth: 0 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
                    <span style={{ ...t.font.heading3, color: t.text.primary }}>{x(["Tzvi Hirsh (Henek) Goldblum", "צבי הירש (הנק) גולדבלום"])}</span>
                    <span dir={he ? "ltr" : "rtl"} lang={he ? "en" : "he"} style={{ ...t.font.heading3, color: t.text.secondary }}>{he ? "Tzvi Hirsh (Henek) Goldblum" : "צבי הירש גולדבלום"}</span>
                  </div>
                  <div style={{ ...t.font.body2, color: t.text.secondary, marginTop: 6 }}>{x(["Also recorded as Hersh, Hersz, Henek and Zvi Hersh Henick.", "ברישומים גם: Hersh, Hersz, Henek ו־Zvi Hersh Henick."])}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
                    <Pill col={C.survived} label={x(["Survived", "שרד"])} />
                    <Badge he={he} ev="confirmed" label={x(["Confirmed by Yad Vashem records", "מאומת ברישומי יד ושם"])} />
                  </div>
                  </div>
                </div>
                <Properties items={([
                  [["Born", "נולד"], ["23 September 1923, Lipno, Poland, confirmed by the family (Gidon, Dec 2026). The Yad Vashem catalogue and his survivor registration give 23 October 1923. In the transcript of his 2006 interview he says 23.9.1923, as the wartime lists do", "23 בספטמבר 1923, ליפנו, פולין, מאומת לפי המשפחה (גדעון, דצמבר 2026). קטלוג יד ושם ורישום הניצולים נותנים 23 באוקטובר 1923. בתמלול ראיון 2006 הוא אומר 23.9.1923, כמו ברשימות מימי המלחמה"]],
                  [["Parents", "הורים"], ["Aharon Eliahu Goldblum and Bela Malka Goldblum, née Hershkorn. The family confirms Bela Malka (the 1949 immigrant list's 'Hana' is an error). In the video Tzvi names his father as Aharon Eliyahu; the captions hear his mother as 'Bila Feiga', probably garbled.", "אהרן אליהו גולדבלום ובלה מלכה גולדבלום לבית הרשקורן. המשפחה מאשרת בלה מלכה (׳חנה׳ ברשימת העולים מ־1949 היא טעות). בסרטון צבי מציין את אביו כאהרן אליהו; הכתוביות שומעות את אמו כ׳בילה פייגה׳, כנראה בשיבוש."]],
                  [["Siblings", "אחים"], ["By the pages: Dov David (Bolek), Rakhel, Shoshana, Yosef, Beniamin and Nikha. In the video he names five: Yosef, Bolek, Rakhel, Beniamin and Nakhche, and not Shoshana. None survived.", "לפי הדפים: דב דוד (בולק), רחל, שושנה, יוסף, בנימין וניחה. בסרטון הוא מונה חמישה: יוסף, בולק, רחל, בנימין ונחצ׳ה, ולא שושנה. איש מהם לא שרד."]],
                  [["Prisoner numbers", "מספרי אסיר"], ["B-4954 at Auschwitz, 121133 at Buchenwald (probable; 1945 records of Hersz Goldblum, born 23 Sep 1923 in Lipno)", "B-4954 באושוויץ, 121133 בבוכנוולד (סביר; רישומים מ־1945 של Hersz Goldblum, יליד 23 בספטמבר 1923 בליפנו)"]],
                  [["Trade in the camps", "מקצוע במחנות"], ["'Schlosser', locksmith or fitter (Buchenwald cards)", "'Schlosser', מסגר (כרטיסי בוכנוולד)"]],
                  [["Liberated", "שוחרר"], ["28 April 1945, Dora-Nordhausen, by the US Army", "28 באפריל 1945, דורה-נורדהאוזן, בידי הצבא האמריקאי"]],
                  [["Married", "נישא"], ["Civil marriage to Rachel Guterman of Sosnowiec on 26 March 1949 in Goslar, per written replies of 11 December 2026 from the Stadtarchiv Goslar and the Standesamt Goslar. The certificate itself has not been seen. Whether there was an earlier Jewish wedding, and its date, is not known. The family remembers meeting in a DP camp. Registered together in Goslar in 1947 (as 'Heniek Goldblum, 23.9.25, Lipno'). In the video he says he met his wife in Germany, that she was from Sosnowiec, and that he lived in a hotel for freed prisoners rather than a camp.", "נישואים אזרחיים לרחל גוטרמן מסוסנוביץ ב־26 במרץ 1949 בגוסלר, לפי תשובות בכתב מ־11 בדצמבר 2026 מארכיון העיר גוסלר וממשרד הרישום בגוסלר. התעודה עצמה לא נראתה. לא ידוע אם הייתה חופה יהודית מוקדמת יותר, ומה היה תאריכה. במשפחה זוכרים שנפגשו במחנה עקורים. רשומים יחד בגוסלר ב־1947 (בשם 'Heniek Goldblum, 23.9.25, Lipno'). בסרטון הוא אומר שהכיר את אשתו בגרמניה, שהייתה מסוסנוביץ, ושגר במלון לאסירים משוחררים ולא במחנה."]],
                  [["Aliyah", "עלייה"], ["19 Aug 1949 on the ship Anna Marie, with his wife and their daughter Bela (Israel immigrant lists)", "19 באוגוסט 1949 באונייה אנה מרי, עם אשתו ובתם בלה (רשימות העולים לישראל)"]],
                  [["Children", "ילדים"], ["Bela (Bella-Malka), born 13 Apr 1947 in Goslar (Goslar list), and Avivit, born in Israel in 1956, Gidon's mother (family account). Six grandchildren by 1988. The video confirms that the elder daughter, Bela, was born in Germany; in 2006 he has six grandchildren and three great-grandchildren.", "בלה (בלה-מלכה), שנולדה ב־13.4.1947 בגוסלר (רשימת גוסלר), ואביבית, שנולדה בישראל ב־1956, אמו של גדעון (לפי המשפחה). שישה נכדים עד 1988. הסרטון מאשר שהבת הבכורה, בלה, נולדה בגרמניה; ב־2006 יש לו שישה נכדים ושלושה נינים."]],
                  [["Later home", "מגורים בהמשך"], ["Pardesiya, then a housing estate in Netanya (video); Netanya in 1999, per the pages he filed", "פרדסיה, ואחר כך שיכון בנתניה (סרטון); נתניה ב־1999, לפי הדפים שמילא"]],
                  [["Work", "עבודה"], ["Bank Hapoalim, from clerk to head of the foreign-currency department (video, 2:35:29 to 2:37:00)", "בנק הפועלים, מפקיד ועד מנהל מחלקת מט״ח (סרטון, 2:35:29 עד 2:37:00)"]],
                  [["Died", "נפטר"], ["12 or 13 Jan 2007, buried in Netanya, Shikun Vatikim cemetery (BillionGraves; probable)", "12 או 13 בינואר 2007, נקבר בנתניה, בית העלמין שיכון ותיקים (BillionGraves; סביר)"]],
                ] as [B, B][]).map(([k, v]) => ({ label: x(k), value: x(v) }))} />
                <MapLinks he={he} places={[...PLACE_LINKS.lipno, ...PLACE_LINKS.piotrkow, ...PLACE_LINKS.israel]} />
                {docStrip(["Wartime records, 1945", "רישומים מימי המלחמה, 1945"], TZVI_WARTIME)}
                {docStrip(["Post-war records in Goslar, 1947", "רישומים אחרי המלחמה בגוסלר, 1947"], TZVI_DP)}
                {docStrip(["Pages of Testimony, 1950s and 1999", "דפי עד, שנות ה־50 ו־1999"], TZVI_LATER)}
                <div style={{ marginTop: 12 }}>{browseDocs}</div>
              </Section>
              <Section id="wartime-route" heading={x(["Wartime route", "מסלול המלחמה"])} caption={x(["Select a stop to open its notes directly beneath it, or step through with the buttons.", "בחרו תחנה כדי לפתוח את הערותיה מיד מתחתיה, או עברו ביניהן בכפתורים."])}>
                <div className="route-stack" dir={dir}>
                  {ROUTE.map((r, i) => {
                    const on = i === step;
                    return (
                      <div key={r.place} className="route-stop" data-open={on ? "true" : "false"}>
                        <button type="button" id={r.place === "germany" ? "goslar" : r.place} className="stop-toggle stop-card" onClick={() => setStep(i)} aria-pressed={on} aria-expanded={on}>
                          <span className="stop-index" style={{ background: r.col }}>{i + 1}</span>
                          <span style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
                            <span style={{ ...t.font.body2, fontWeight: 600 }}>{x(PL(r.place))}</span>
                            <span style={{ ...t.font.caption, color: t.text.secondary }}>{x(r.phase) + " · " + x(r.dates)}</span>
                          </span>
                          <span className="tap-hint">{on ? x(["Open", "פתוח"]) : x(["Show notes", "הצגת הערות"])} <span className="chevron" aria-hidden="true">▾</span></span>
                        </button>
                        {on ? (
                          <div className="stop-body">
                            {ul(r.points)}
                            {STOP_DOCS[r.place] ? <div style={{ marginTop: 12 }}>{thumbs(STOP_DOCS[r.place], true)}</div> : null}
                            {srcLine(r.links)}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
                <div dir={dir} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                  <Button label={x(["Previous", "הקודם"])} disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))} />
                  <Button label={x(["Next", "הבא"])} variant="primary" disabled={step === ROUTE.length - 1} onClick={() => setStep(Math.min(ROUTE.length - 1, step + 1))} />
                  <a className="btn quiet" href={buildPath({ lang, tab: "timeline", tz: "life", ra: "about", so: "records" }, "timeline")}>{x(["Full timeline", "ציר הזמן המלא"])}</a>
                </div>
                <Text>{x(["His registration also lists the Chrzanów ghetto, which is not in the full video testimony, the catalogue summary or the memoir; where it fits is not known.", "ברישום שלו מופיע גם גטו חז'נוב, שאינו מופיע בעדות הווידאו המלאה, בתקציר הקטלוג או בזיכרונות; לא ידוע היכן הוא משתלב."])}</Text>
              </Section>
            </Fragment>
          ) : null}
          {tz === "words" ? (
            <Fragment>
              <Section id="testimony" heading={x(["Video testimony, 2006", "עדות וידאו, 2006"])} caption={x(["Hebrew, 2 hours 38 minutes. Our English and Hebrew notes follow Yad Vashem's own text transcript (interviewer Ronit Wilder, transcriber Orly Ben Yona); the times come from YouTube's auto-generated captions.", "בעברית, שעתיים ו־38 דקות. ההערות באנגלית ובעברית להלן נשענות על התמלול הכתוב של יד ושם (מראיינת: רונית וילדר, מתמללת: אורלי בן יונה); הזמנים לקוחים מהכתוביות האוטומטיות של יוטיוב."])}>
                <Properties items={([
                  [["Recorded", "הוקלטה"], ["31 May 2006, in Israel, in Hebrew; Tzvi is 82", "31 במאי 2006, בישראל, בעברית; צבי בן 82"]],
                  [["Yad Vashem record", "רשומה ביד ושם"], ["Document 5730624: the Testimonies Department of the Yad Vashem Archives (O.3), file 12952, tape VT-6205, reference 03/12952; Hebrew, 45 transcript pages, recorded in Israel on 31 May 2006 and catalogued as created 31/05/06. Interviewer: Ronit Wilder; transcript typed by Orly Ben Yona. The catalogue lists his birth as 23/10/1923 in Lipno and summarises 'an unsuccessful attempt to escape with his brother' and a rescue from death by the block elder in November 1944. The transcript text was copied from the record page in a browser (the site refuses automatic access) and read on 6 Dec 2026.", "מסמך 5730624: המחלקה לעדויות בארכיון יד ושם (O.3), תיק 12952, קלטת VT-6205, סימוכין 03/12952; בעברית, 45 עמודי תמלול, הוקלט בישראל ב־31 במאי 2006 ורשום כנוצר ב־31/05/06. מראיינת: רונית וילדר; את התמלול הקלידה אורלי בן יונה. הקטלוג מציין לידה ב־23/10/1923 בליפנו ומסכם ׳ניסיון בריחה כושל עם אחיו׳ והצלה ממוות בידי ראש הבלוק בנובמבר 1944. נוסח התמלול הועתק מדף הרשומה בדפדפן (האתר חוסם גישה אוטומטית) ונקרא ב־6 בדצמבר 2026."]],
                  [["Video", "סרטון"], ["On Yad Vashem's Hebrew YouTube channel, uploaded 31 Dec 2024; 2:38:23", "בערוץ היוטיוב העברי של יד ושם, הועלה ב־31 בדצמבר 2024; 2:38:23"]],
                  [["Named as", "השם ברישום"], ["Zvi Hersh Henick Goldblum, born in Lipno on 23/10/1923 (catalogue). In the transcript he says 23.9.1923. Confirmed by the family (Gidon, Dec 2026): 23 September 1923.", "Zvi Hersh Henick Goldblum, יליד ליפנו, 23/10/1923 (קטלוג). בתמלול הוא אומר 23.9.1923. מאומת לפי המשפחה (גדעון, דצמבר 2026): 23 בספטמבר 1923."]],
                  [["How reliable", "מידת הוודאות"], ["The Yad Vashem transcript is the main text. It is typed, with the transcriber's own spellings of names and places (Cieszanów appears as 'CIESZANOW'), and it can hold slips. It carries no times, so the times come from YouTube's auto-captions and may be a few seconds off. Where the interviewer suggests a date or a name, the page says so.", "התמלול של יד ושם הוא הטקסט העיקרי. הוא מוקלד, בכתיב של המתמללת לשמות ולמקומות (צ׳שנוב מופיעה כ־CIESZANOW), ויכולות להיות בו טעויות. אין בו זמנים, ולכן הזמנים לקוחים מהכתוביות האוטומטיות של יוטיוב ועשויים לסטות בכמה שניות. כשהמראיינת מציעה תאריך או שם, הדף מציין זאת."]],
                ] as [B, B][]).map(([k, v]) => ({ label: x(k), value: x(v) }))} />
                <LinkCards links={links([YV_TX, YT, VIDEO, ytAt(164, ["From 0:02:44: his parents and siblings", "מ־0:02:44: הוריו ואחיו"]), ytAt(2914, ["From 0:48:34: the expulsion to Piotrków", "מ־0:48:34: הגירוש לפיוטרקוב"]), ytAt(6300, ["From 1:45:00: the selection at Birkenau", "מ־1:45:00: הסלקציה בבירקנאו"]), ytAt(8686, ["From 2:24:46: after the war", "מ־2:24:46: אחרי המלחמה"]), ytAt(9007, ["From 2:30:07: aliyah and life in Israel", "מ־2:30:07: עלייה וחיים בישראל"])])} />
                <Table columns={[x(["Time", "זמן"]), x(["What Tzvi says", "מה צבי אומר"]), x(["Compared with this page", "השוואה לדף"])]}
                  rows={TESTIMONY.map(([tm, what, cmp]) => [tm, x(what), x(cmp)])} />
                <Text>{x(["What the transcript settles: his mother's name as he gives it ('Beyla Feiga', née Hershorn), six children and no Shoshana, his grandfather Avraham Yitzhak Hershkorn, Cieszanów as the border camp, the French block elder Marcel of block 31, the separation from his brother, the Beit Lid transit camp, the hotel after the war and his career at Bank Hapoalim. What it leaves open: the town where he met Rachel, and when he reached Birkenau. The places where the video differs from the page are under 'Where the records differ' below and in the Sources tab.", "מה שהתמלול מכריע: שם אמו כפי שהוא נוקב בו (׳ביילה פייגה׳ לבית הרשהורן), שישה ילדים ובלי שושנה, סבו אברהם יצחק הרשקורן, צ׳שנוב כמחנה הגבול, ראש הבלוק הצרפתי מרסל בצריף 31, הפרידה מאחיו, מחנה המעבר בית ליד, המלון אחרי המלחמה והקריירה בבנק הפועלים. מה שנשאר פתוח: העיירה שבה הכיר את רחל, ומתי הגיע לבירקנאו. המקומות שבהם הסרטון שונה מהדף מופיעים להלן תחת ׳היכן הרישומים חלוקים׳ ובלשונית המקורות."])}</Text>
              </Section>
              <Section id="memoir" heading={x(["In his own words, 1988", "במילותיו שלו, 1988"])}>
                <Text>{x(["In 1988 Tzvi wrote Chapters of Horror for Sefer Lipno, the Lipno memorial book (pages 251–254). The English translation is by Meir Livneh.", "ב־1988 כתב צבי את 'פרקי אימה' לספר ליפנו, ספר היזכור של הקהילה (עמודים 251–254). הציטוטים כאן לקוחים מהמקור העברי."])}</Text>
                {QUOTES.map((q) => (
                  <Quote key={q[0]} cite={x(["Tzvi Goldblum, Chapters of Horror, Sefer Lipno (1988), translated by Meir Livneh", "צבי גולדבלום, 'פרקי אימה', ספר ליפנו (1988), המקור העברי"])}>{x(q)}</Quote>
                ))}
                <BulletList items={([
                  ["His father was a watchmaker and his mother kept house.", "אביו היה שען ואמו עקרת בית."],
                  ["His two elder brothers, Bulek and Joseph, had fled to Russia; his sister Rachel stayed with their parents.", "שני אחיו הגדולים, בולק ויוסף, ברחו לרוסיה; אחותו רחל נשארה עם ההורים."],
                  ["He was wounded in the left elbow and treated with his friend Michael Bar, who later lived in Canada.", "נפצע במרפק יד שמאל ואושפז יחד עם חברו מיכאל בר, שחי לימים בקנדה."],
                  ["By 1988 he was married, with two daughters and six grandchildren.", "ב־1988 היה נשוי, אב לשתי בנות וסב לשישה נכדים."],
                ] as B[]).map((b) => x(b))} />
                <LinkCards links={links([MEM_EN, MEM_HE, ZCHOR])} />
              </Section>
            </Fragment>
          ) : null}
          {tz === "family" ? (
            <Fragment>
              <Section id="tzvi-family" heading={x(["His family", "משפחתו"])}>
                <Table columns={[x(["Name", "שם"]), x(["Relationship", "קרבה"]), x(["Fate (per the page)", "גורל (לפי הדף)"])]}
                  rows={([
                    [["Aharon Eliahu", "אהרן אליהו"], ["Father, age 50", "אב, בן 50"], ["Treblinka, 1942", "טרבלינקה, 1942"]],
                    [["Bela Malka, née Hershkorn", "בלה מלכה לבית הרשקורן"], ["Mother, age 42; born 1890 in Lipno on a second page", "אם, בת 42; ילידת 1890 בליפנו לפי דף שני"], ["1942: Treblinka on one page, Auschwitz on the other", "1942: טרבלינקה בדף אחד, אושוויץ בדף השני"]],
                    [["Dov David (Bolek)", "דב דוד (בולק)"], ["Brother, born 1921", "אח, יליד 1921"], ["Auschwitz, 1942", "אושוויץ, 1942"]],
                    [["Shoshana", "שושנה"], ["Sister, born 1923", "אחות, ילידת 1923"], ["Auschwitz, 1942", "אושוויץ, 1942"]],
                    [["Rakhel", "רחל"], ["Sister, age 19", "אחות, בת 19"], ["Treblinka, 1942", "טרבלינקה, 1942"]],
                    [["Yosef", "יוסף"], ["Brother; born 1928 per one page, age 25 at death per another", "אח; יליד 1928 לפי דף אחד, בן 25 במותו לפי דף אחר"], ["Auschwitz, 1944", "אושוויץ, 1944"]],
                    [["Beniamin", "בנימין"], ["Brother, age 11", "אח, בן 11"], ["Treblinka, 1942", "טרבלינקה, 1942"]],
                    [["Nikha (Nekha)", "ניחה (נחה)"], ["Sister, age 6", "אחות, בת 6"], ["Treblinka, 1942", "טרבלינקה, 1942"]],
                  ] as [B, B, B][]).map(([a, b, c]) => [x(a), x(b), { text: x(c), tone: "danger" as const }])} />
                <Text>{x(["Tzvi filed Pages of Testimony for each of them, in the 1950s and again in 1999. Every person, with their records and how sure each fact is, is in the Family tree tab.", "צבי מילא דפי עד לכל אחד מהם, בשנות ה־50 ושוב ב־1999. כל אדם, עם הרישומים ומידת הוודאות של כל עובדה, מופיע בלשונית עץ המשפחה."])}</Text>
                {docStrip(["Pages he filed", "דפים שמילא"], DOCS.filter((d) => d.fam === "goldblum" && d.kind === K_POT).map((d) => d.id))}
                <Text>{x(["Other Goldblums from Lipno, relation unknown: the memorial book's necrology lists Mosheh, Paula and Shmuel Goldblum and 'Family of'; a JDC Vilna refugee list has a Wólf Ber Goldblum, born 1919 in Lipno. Nothing yet ties them to Tzvi's family.", "בני גולדבלום אחרים מליפנו, הקרבה לא ידועה: ברשימת הנספים בספר היזכור מופיעים משה, פאולה ושמואל גולדבלום ו'משפחת'; ברשימת הפליטים של הג'וינט בווילנה מופיע Wólf Ber Goldblum, יליד 1919 בליפנו. עדיין אין דבר שקושר אותם למשפחת צבי."])}</Text>
                <div><a className="btn" href={buildPath({ lang, tab: "tree", tz: "life", ra: "about", so: "records" }, "family-tree")}>{x(["Open the family tree", "לעץ המשפחה"])}</a></div>
              </Section>
              <Section id="tzvi-diffs" heading={x(["Where the records differ", "היכן הרישומים חלוקים"])}>
                <div dir={dir} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 10 }}>
                  {TZVI_DIFFS.map(([k, v]) => (
                    <div key={k[0]} style={{ borderInlineStart: `3px solid ${C.memoir}`, background: C.memoir + "10", borderRadius: 10, padding: "10px 14px" }}>
                      <div style={{ ...t.font.body2, fontWeight: 600, color: t.text.primary }}>{x(k)}</div>
                      <div style={{ ...t.font.body2, color: t.text.secondary, marginTop: 2 }}>{x(v)}</div>
                    </div>
                  ))}
                </div>
                <Text>{x(["Differences like these are normal between records written decades apart. They are noted, not resolved.", "הבדלים כאלה שכיחים בין רישומים שנכתבו בהפרש של עשרות שנים. הם מצוינים, לא מוכרעים."])}</Text>
              </Section>
              <Section id="town-history" heading={x(["Lipno, Piotrków and Ostrowiec", "ליפנו, פיוטרקוב ואוסטרובייץ"])}>
                <BulletList items={([
                  ["Lipno had about 3,000 Jews in December 1939 (2,979).", "בליפנו חיו כ־3,000 יהודים בדצמבר 1939 (2,979)."],
                  ["Its synagogue was burned by late October 1939.", "בית הכנסת נשרף עד סוף אוקטובר 1939."],
                  ["The Jews were expelled between 1 and 21 December 1939, mostly to Włocławek; by the end of 1939 no Jews were left.", "היהודים גורשו בין 1 ל־21 בדצמבר 1939, רובם לוולוצלבק; עד סוף 1939 לא נותרו יהודים בעיר."],
                  ["About 300 Lipno Jews were in the Warsaw Ghetto by August 1940.", "עד אוגוסט 1940 היו כ־300 מיהודי ליפנו בגטו ורשה."],
                  ["Piotrków Trybunalski had the first ghetto in occupied Poland. The main deportation to Treblinka ran 14–21 October 1942; most of the remaining work block was deported in July 1943.", "בפיוטרקוב טריבונלסקי הוקם הגטו הראשון בפולין הכבושה. הגירוש הגדול לטרבלינקה התקיים ב־14–21 באוקטובר 1942; רוב גוש העבודה שנותר גורש ביולי 1943."],
                  ["The Piotrków memorial book describes the plywood factory, Holzwerke Di-Fi, on Bugaj.", "ספר היזכור של פיוטרקוב מתאר את מפעל הדיקט Holzwerke Di-Fi בבוגאי."],
                  ["The Ostrowiec works (Zakłady Ostrowieckie, also called Hermann Göring Werke) ran a labour camp from 1 April 1943 to 3 August 1944, whose inmates were then sent to Auschwitz.", "מפעלי אוסטרובייץ (Zakłady Ostrowieckie, הידועים גם כמפעלי הרמן גרינג) הפעילו מחנה עבודה מ־1 באפריל 1943 עד 3 באוגוסט 1944, ואסיריו נשלחו אז לאושוויץ."],
                ] as B[]).map((b) => x(b))} />
                <LinkCards links={links([LIPNO_VS, LIPNO_PINKAS, LIPNO_JVL, JDC, PIO, PIO_DEP, PIO_PLY, OSTR])} />
              </Section>
              <Section id="tzvi-records" heading={x(["All records for Tzvi", "כל הרישומים על צבי"])}>
                <LinkCards links={links([REG, AR_BW_L, LIST_B, SURV1, SURV2, VIDEO, USHMM_LIST, USHMM_SEARCH, JG_TRANSPORT, JG_PN, JG_SP, MEM_EN, MEM_HE, AROLSEN_DORA, JRI_ARON, JG_VILNA])} />
              </Section>
            </Fragment>
          ) : null}
        </Fragment>
      ) : null}

      {tab === "rachel" ? (
        <Fragment>
          {sub(ra, setRa, [["about", ["About her", "עליה"]], ["family", ["Her family", "משפחתה"]], ["town", ["Sosnowiec in the war", "סוסנוביץ במלחמה"]]], (value) => buildPath({ lang, tab: "rachel", tz: "life", ra: value, so: "records" }))}
          {ra === "about" ? (
            <Fragment>
              <Section id="sosnowiec" heading={x(["Rachel Goldblum, née Guterman", "רחל גולדבלום לבית גוטרמן"])}>
                <div dir={dir} style={{ border: `1px solid ${t.border.default}`, borderInlineStart: `6px solid ${C.guterman}`, borderRadius: 16, padding: "18px 20px", background: C.guterman + "12" }}>
                  <div style={{ ...t.font.heading3, color: t.text.primary }}>{x(["Rachel (Rakhel) Goldblum, née Guterman", "רחל גולדבלום לבית גוטרמן"])}</div>
                  <div style={{ ...t.font.body2, color: t.text.secondary, marginTop: 6 }}>{x(["The family remembers Guttman or Gutterman, from 'Sosnovich'. Sosnovitz is the Yiddish name of Sosnowiec, and the pages she filed spell the name Guterman.", "במשפחה זכור השם גוטמן או גוטרמן, מסוסנוביץ. בדפי העד שמילאה בעצמה השם נכתב Guterman."])}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
                    <Pill col={C.survived} label={x(["Survived", "שרדה"])} />
                    <Badge he={he} ev="confirmed" label={x(["Maiden name confirmed", "שם הנעורים מאומת"])} />
                    <Badge he={he} ev="pending" label={x(["Wartime path not yet known", "דרכה במלחמה עדיין לא ידועה"])} />
                  </div>
                </div>
                <Properties items={([
                  [["Hometown", "עיר מוצא"], ["Sosnowiec, Poland", "סוסנוביץ, פולין"]],
                  [["Father", "אב"], ["Kalman Guterman, born 1887, a shoe merchant", "קלמן גוטרמן, יליד 1887, סוחר נעליים"]],
                  [["Born", "נולדה"], ["Postwar records give 25 May 1923, Sosnowiec; the February 1943 Środula list gives 25 May 1920. The conflict is unresolved (see Where sources differ).", "רישומים מאחרי המלחמה נותנים 25 במאי 1923, סוסנוביץ; רשימת שרדולה מפברואר 1943 נותנת 25 במאי 1920. הסתירה לא הוכרעה (ראו היכן המקורות חלוקים)."]],
                  [["Married", "נישאה"], ["Civil marriage to Tzvi Hirsh Goldblum on 26 March 1949 in Goslar, per written replies of 11 December 2026 from the Stadtarchiv Goslar and the Standesamt Goslar. The certificate itself has not been seen. Whether there was an earlier Jewish wedding, and its date, is not known. In July 1946 she was still listed as Guterman in Goslar; by 1947 she was Rachela Goldblum there, with Heniek and their baby, before the civil marriage.", "נישואים אזרחיים לצבי הירש גולדבלום ב־26 במרץ 1949 בגוסלר, לפי תשובות בכתב מ־11 בדצמבר 2026 מארכיון העיר גוסלר וממשרד הרישום בגוסלר. התעודה עצמה לא נראתה. לא ידוע אם הייתה חופה יהודית מוקדמת יותר, ומה היה תאריכה. ביולי 1946 עוד נרשמה בגוסלר כגוטרמן; ב־1947 כבר רחלה גולדבלום שם, עם הניק ובתם, לפני הנישואים האזרחיים."]],
                  [["Goslar", "גוסלר"], ["Jewish Committee list, 15 Jul 1946 (as Guterman); list of registered Jews, 1947, at Gundenstr. 1; Joint Location Service card, Belsen camp, 9 Oct 1947. Confirmed by records and by the family.", "רשימת הוועד היהודי, 15.7.1946 (כגוטרמן); רשימת היהודים הרשומים, 1947, ב־Gundenstr. 1; כרטיס שירות האיתור של הג'וינט, מחנה בלזן, 9.10.1947. מאומת ברישומים ובידי המשפחה."]],
                  [["In 1949", "ב־1949"], ["A housewife, registered with the IRO on 22 Apr 1949 at '45, DPACS, Holme', probably DPACS 45, the Bergen-Belsen (Hohne) DP camp", "עקרת בית, נרשמה ב־IRO ב־22 באפריל 1949 ב־'45, DPACS, Holme', כנראה DPACS 45, מחנה העקורים ברגן-בלזן (הונה)"]],
                  [["Aliyah", "עלייה"], ["19 Aug 1949 on the ship Anna Marie, with Tzvi and their daughter Bela (Israel immigrant lists)", "19 באוגוסט 1949 באונייה אנה מרי, עם צבי ובתם בלה (רשימות העולים לישראל)"]],
                  [["Children", "ילדים"], ["Bela (Bella-Malka), born 13 Apr 1947 in Goslar, and Avivit, born in Israel in 1956, Gidon's mother (family account)", "בלה (בלה-מלכה), שנולדה ב־13.4.1947 בגוסלר, ואביבית, שנולדה בישראל ב־1956, אמו של גדעון (לפי המשפחה)"]],
                ] as [B, B][]).map(([k, v]) => ({ label: x(k), value: x(v) }))} />
                {docStrip(["Wartime Sosnowiec records, 1940–1943", "מסמכי תקופת המלחמה בסוסנוביץ, 1940–1943"], RACHEL_WARTIME)}
                {docStrip(["Post-war DP records, 1946–1949", "רישומים אחרי המלחמה, 1946–1949"], RACHEL_DP)}
                {docStrip(["Pages she filed, 1950s", "דפים שמילאה, שנות ה־50"], RACHEL_LATER)}
                <div style={{ marginTop: 12 }}>{browseDocs}</div>
              </Section>
              <Section id="rachel-known" heading={x(["What we know, and what we don't", "מה ידוע, ומה עדיין לא"])}>
                <div dir={dir} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                  {([
                    { ti: ["Known from records", "ידוע מרישומים"] as B, col: C.guterman, dashed: false, items: [["Her maiden name, Guterman, and her father Kalman of Sosnowiec.", "שם נעוריה, גוטרמן, ואביה קלמן מסוסנוביץ."], ["She filed Pages of Testimony for Kalman, David, Karola and Malka Guterman.", "היא מילאה דפי עד לקלמן, דוד, קרולה ומלכה גוטרמן."], ["Civil marriage to Tzvi on 26 March 1949 in Goslar. They came to Israel with their daughter in 1949, arriving on 19 Aug 1949 aboard the Anna Marie (immigrant lists).", "נישואים אזרחיים לצבי ב־26 במרץ 1949 בגוסלר. עלו לישראל עם בתם ב־1949, והגיעו ב־19 באוגוסט 1949 באונייה אנה מרי (רשימות העולים)."], ["She lived in Goslar in 1946–47: registered there as Rachela Guterman in July 1946, and as Rachela Goldblum with Heniek and Bella-Malka in 1947.", "גרה בגוסלר ב־1946–47: נרשמה שם כרחלה גוטרמן ביולי 1946, וכרחלה גולדבלום עם הניק ובלה-מלכה ב־1947."], ["Probably her: a 1949 IRO card for Rachela Goldblum, born 25 May 1923 in Sosnowiec, a family member of 'Goldblum, Henry[k]'.", "כנראה היא: כרטיס IRO מ־1949 על שם רחלה גולדבלום, ילידת 25 במאי 1923 בסוסנוביץ, בת משפחה של 'Goldblum, Henry[k]'."], ["By the family account, she met Tzvi in a DP camp in Germany, where their daughter Bela was born; Avivit, Gidon's mother, was born in Israel in 1956.", "לפי המשפחה, היא פגשה את צבי במחנה עקורים בגרמניה, שם נולדה בתם בלה; אביבית, אמו של גדעון, נולדה בישראל ב־1956."]] as B[] },
                    { ti: ["Not yet known", "עדיין לא ידוע"] as B, col: C.unknown, dashed: true, items: [["Which birth year is right: 25 May 1923 on the postwar records, or 25 May 1920 on the February 1943 Środula list.", "איזו שנת לידה נכונה: 25 במאי 1923 ברישומים מאחרי המלחמה, או 25 במאי 1920 ברשימת שרדולה מפברואר 1943."], ["Where she was during the war: a ghetto, camps, or hiding.", "היכן הייתה במלחמה: גטו, מחנות או מסתור."], ["Where exactly she and Tzvi met (the family remembers a DP camp; the records point to Goslar and the Belsen camp). Whether there was a Jewish wedding before the civil marriage of 26 March 1949, and its date.", "היכן בדיוק נפגשו היא וצבי (במשפחה זוכרים מחנה עקורים; הרישומים מצביעים על גוסלר ועל מחנה בלזן). האם הייתה חופה יהודית לפני הנישואים האזרחיים ב־26 במרץ 1949, ומה היה תאריכה."], ["Where she was during the war: no camp record has been found yet.", "היכן הייתה במלחמה: עדיין לא נמצא רישום מחנה."], ["Any survivor registration or testimony of her own; the 1949 IRO card is the only record of her own found so far.", "רישום ניצולים או עדות משלה; כרטיס ה־IRO מ־1949 הוא הרישום היחיד שלה שנמצא עד כה."]] as B[] },
                  ]).map((p) => (
                    <div key={p.ti[0]} style={{ border: `1px ${p.dashed ? "dashed" : "solid"} ${p.col}`, borderTop: `4px ${p.dashed ? "dashed" : "solid"} ${p.col}`, borderRadius: 16, padding: "14px 18px", background: p.dashed ? "transparent" : p.col + "12", minWidth: 0 }}>
                      <div style={{ ...t.font.body1, fontWeight: 600, color: t.text.primary }}>{x(p.ti)}</div>
                      {ul(p.items)}
                    </div>
                  ))}
                </div>
              </Section>
              <Section id="goslar" heading={x(["Marriage and later life", "נישואים והחיים שאחרי"])}>
                <Table columns={[x(["Fact", "נושא"]), x(["What we know", "מה ידוע"]), x(["Evidence", "ראיות"])]} rows={([
                  [["Maiden name", "שם נעורים"], ["Guterman, from the pages she filed as Rakhel Goldblum, daughter of Kalman. Guttman and Gutterman are common variants of the same name.", "גוטרמן, לפי הדפים שמילאה בשם רחל גולדבלום, בת קלמן. גוטמן וגוטרמן הם כתיבים נפוצים של אותו שם."], "confirmed", null],
                  [["Town", "עיר"], ["Sosnowiec. The family's 'Sosnovich' matches the Yiddish Sosnovitz.", "סוסנוביץ, כפי שזוכרת המשפחה."], "confirmed", null],
                  [["Marriage", "נישואים"], ["Civil marriage on 26 March 1949 in Goslar. The Stadtarchiv Goslar gave the date from the historical residents' card index, and the Standesamt Goslar located the marriage register entry, in written replies dated 11 December 2026. The certificate itself has not been seen. Bela was born on 13 April 1947, before this civil marriage. Whether there was an earlier Jewish wedding, and its date, is not known.", "נישואים אזרחיים ב־26 במרץ 1949 בגוסלר. ארכיון העיר גוסלר מסר את התאריך מכרטסת התושבים ההיסטורית, ומשרד הרישום בגוסלר איתר את רישום הנישואים, בתשובות בכתב מ־11 בדצמבר 2026. התעודה עצמה לא נראתה. בלה נולדה ב־13 באפריל 1947, לפני הנישואים האזרחיים האלה. לא ידוע אם הייתה חופה יהודית מוקדמת יותר, ומה היה תאריכה."], "confirmed", ["Confirmed: civil marriage, 26 March 1949, Goslar", "מאומת: נישואים אזרחיים, 26 במרץ 1949, גוסלר"]],
                  [["Aliyah", "עלייה"], ["Came to Israel in 1949 with Tzvi and their daughter.", "עלתה לישראל ב־1949 עם צבי ובתם."], "confirmed", null],
                  [["Refugee card, 1949", "כרטיס פליטה, 1949"], ["IRO card 306844 for Rachela Goldblum, born 25.5.23 in Sosnowiec, a housewife, a family member of 'Goldblum, Henry[k]'. Registered 22 Apr 1949; card dated 19 Oct 1949; place '45, DPACS, Holme'. It names no children, camps or destination.", "כרטיס IRO מס' 306844 על שם רחלה גולדבלום, ילידת 25.5.23 בסוסנוביץ, עקרת בית, בת משפחה של 'Goldblum, Henry[k]'. נרשמה 22 באפריל 1949; הכרטיס מתוארך 19 באוקטובר 1949; מקום '45, DPACS, Holme'. אין בו ילדים, מחנות או יעד."], "probable", ["Probable: the name, town and husband fit", "סביר: השם, העיר והבעל תואמים"]],
                  [["Where they met", "היכן נפגשו"], ["In a postwar refugee (DP) camp in Germany.", "במחנה עקורים בגרמניה אחרי המלחמה."], "family", null],
                  [["Camp in 1949", "המחנה ב־1949"], ["Her IRO card reads '45, DPACS, Holme'. DPACS were the numbered staff units that ran DP assembly centres in the British zone. The Arolsen DP camp inventory lists DPACS 45 for the Bergen-Belsen DP camp (AC 2512) and the Glyn Hughes Hospital at Hohne, and the British officially called the Belsen camp Hohne. So 'Holme' is probably Hohne, a misreading or misspelling. The inventory does not say in which years the number was used.", "בכרטיס ה־IRO שלה כתוב '45, DPACS, Holme'. DPACS היו צוותים ממוספרים שניהלו מרכזי קליטה לעקורים באזור הבריטי. במפתח מחנות העקורים של ארולסן DPACS 45 משויך למחנה העקורים ברגן-בלזן (AC 2512) ולבית החולים גלין יוז בהונה, והבריטים קראו רשמית למחנה בלזן הונה (Hohne). לכן 'Holme' הוא כנראה Hohne, טעות קריאה או כתיב. המפתח אינו מציין באילו שנים שימש המספר."], "probable", ["Probable: Bergen-Belsen (Hohne)", "סביר: ברגן-בלזן (הונה)"]],
                  [["Goslar, 1946–47", "גוסלר, 1946–47"], ["Jewish Committee list of 15 Jul 1946: 'Guterman Rachela 25.5.23 Sosnowicz', last residence Sosnowicz. List of registered Jews, 1947: Rachela Goldblum and Bella-Malka at Gundenstr. 1, Heniek at Mauerstr. 3. Joint Location Service card, Belsen camp, 9 Oct 1947: Gundenstr. 1, Goslar. Gidon confirms Goslar is the town the family remembers.", "רשימת הוועד היהודי מ־15.7.1946: 'Guterman Rachela 25.5.23 Sosnowicz', מקום מגורים אחרון סוסנוביץ. רשימת היהודים הרשומים, 1947: רחלה גולדבלום ובלה-מלכה ב־Gundenstr. 1, הניק ב־Mauerstr. 3. כרטיס שירות האיתור של הג'וינט, מחנה בלזן, 9.10.1947: Gundenstr. 1, גוסלר. גדעון מאשר שגוסלר היא העיר שהמשפחה זוכרת."], "confirmed", ["Records and family account", "רישומים ועדות המשפחה"]],
                  [["Daughters", "בנות"], ["Bela (Bella-Malka), born 13 Apr 1947 in Goslar (Goslar list), came with them in 1949; Avivit, Gidon's mother, was born in Israel in 1956 (family account). In 1988 Tzvi wrote that he had two daughters and six grandchildren.", "בלה (בלה-מלכה), שנולדה ב־13.4.1947 בגוסלר (רשימת גוסלר), עלתה איתם ב־1949; אביבית, אמו של גדעון, נולדה בישראל ב־1956 (לפי המשפחה). ב־1988 כתב צבי שיש לו שתי בנות ושישה נכדים."], "confirmed", ["Bela: record; Avivit: family account", "בלה: רישום; אביבית: לפי המשפחה"]],
                  [["Mania and Bala Guterman", "מניה ובלה (Bala) גוטרמן"], ["On both Goslar lists, next to her: Mania (born 8.8.20 in Wien on one list, Sosnowicz on the other) and Bala (8.12.25, Sosnowicz), at Breitestr. 46. Possibly relatives (a sister, cousin or sister-in-law?); unverified. A Bala Guterman of Sosnowiec also appears in Pinkas HaNitzolim II.", "בשתי רשימות גוסלר, לידה: מניה (ילידת 8.8.20, בווינה ברשימה אחת ובסוסנוביץ באחרת) ובלה (Bala, 8.12.25, סוסנוביץ), ב־Breitestr. 46. אולי קרובות (אחות, בת דודה או גיסה?); לא מאומת. Bala Guterman מסוסנוביץ מופיעה גם בפנקס הניצולים ב'."], "possible", ["Possible relatives", "קרובות אפשריות"]],
                  [["Court notice, 1946", "הודעת בית משפט, 1946"], ["A JRI-Poland index entry points to a notice in Monitor Polski 143/5/1946 from the Sosnowiec District Court concerning a Ruchla Guterman. Such notices were often death-declaration proceedings. It may or may not concern Rachel or her family; the notice itself has not been read.", "אינדקס JRI-Poland מפנה להודעה ב־Monitor Polski 143/5/1946 מטעם בית המשפט המחוזי בסוסנוביץ בעניין Ruchla Guterman. הודעות כאלה עסקו לעתים קרובות בהליכי הכרזת מוות. ייתכן שהיא נוגעת לרחל או למשפחתה וייתכן שלא; ההודעה עצמה טרם נקראה."], "possible", ["Unverified lead", "כיוון לא מאומת"]],
                  [["Rysza Goldblum, Bergen-Belsen DP camp", "Rysza גולדבלום, מחנה העקורים ברגן-בלזן"], ["A 1945 Jewish Agency survivor list (6140516). The given name is close to Rakhel, but nothing else matches, and a different Goldblum family from Dąbrowa and Katowice is well documented at that camp.", "רשימת ניצולים של הסוכנות היהודית מ־1945 (6140516). השם הפרטי קרוב לרחל, אבל שום פרט אחר אינו תואם, ובמחנה מתועדת היטב משפחת גולדבלום אחרת מדומברובה ומקטוביץ."], "possible", ["Possible, weak", "אפשרי, חלש"]],
                ] as [B, B, Ev, B | null][]).map(([a, b, ev, lab]) => [x(a), x(b), <Badge he={he} ev={ev} label={lab ? x(lab) : undefined} />])} />
                <MapLinks he={he} places={PLACE_LINKS.goslar} />
                <LinkCards links={links([AR_GOSW, AR_GOS3, AR_GOS1, AR_AJDC, AR_DP_L, VIDEO, MEM_EN, RYSZA, JRI_MON])} />
              </Section>
              <Section id="rachel-camp" heading={x(["Looking for the camp and the 1949 aliyah", "מחפשים את המחנה ואת העלייה ב־1949"])} caption={x(["Research notes as of 5 Dec 2026. The Goslar records are findings; the rest are leads.", "הערות מחקר נכון ל־5 בדצמבר 2026. רישומי גוסלר הם ממצאים; השאר כיוונים."])}>
                <BulletList items={([
                  ["DPACS stood for Displaced Persons Assembly Centre Staff: the numbered British-zone units that ran one or more DP camps. The numbers were also used as postal addresses.", "DPACS פירושו צוות מרכז קליטה לעקורים (Displaced Persons Assembly Centre Staff): יחידות ממוספרות באזור הבריטי שניהלו מחנה עקורים אחד או יותר. המספרים שימשו גם ככתובות דואר."],
                  ["The Arolsen Archives DP camp inventory gives DPACS 45 for the Bergen-Belsen DP camp and for the Glyn Hughes Hospital at Hohne. The British named the Belsen DP camp 'Hohne Camp'. 'Holme' on Rachel's card is probably Hohne.", "במפתח מחנות העקורים של ארכיון ארולסן DPACS 45 משויך למחנה העקורים ברגן-בלזן ולבית החולים גלין יוז בהונה. הבריטים קראו למחנה העקורים בלזן 'Hohne Camp'. 'Holme' שבכרטיס של רחל הוא כנראה Hohne."],
                  ["Found in Arolsen: the family lived in Goslar, a town in the British zone, in 1946–47 (Jewish Committee list, July 1946; list of registered Jews, 1947). The Joint's Location Service at the Belsen camp also recorded Rachela in Goslar in Oct 1947, which fits the Hohne/Belsen reading. Gidon confirms Goslar is the name the family remembers.", "נמצא בארולסן: המשפחה גרה בגוסלר, עיר באזור הבריטי, ב־1946–47 (רשימת הוועד היהודי, יולי 1946; רשימת היהודים הרשומים, 1947). גם שירות האיתור של הג'וינט במחנה בלזן רשם את רחלה בגוסלר באוקטובר 1947, וזה תואם את הקריאה הונה/בלזן. גדעון מאשר שגוסלר הוא השם שהמשפחה זוכרת."],
                  ["The civil marriage is dated 26 March 1949 in Goslar, from archive replies of 11 December 2026; the certificate itself has not been seen. Still open: where exactly they met (the family remembers a DP camp), whether there was an earlier Jewish wedding, the emigration ship, and Rachel's wartime camps. Tzvi's Arolsen file (T/D 430.203) lists 16 documents, of which only 4 can be viewed online.", "הנישואים האזרחיים מתוארכים ל־26 במרץ 1949 בגוסלר, לפי תשובות הארכיון מ־11 בדצמבר 2026; התעודה עצמה לא נראתה. עדיין פתוח: היכן בדיוק נפגשו (במשפחה זוכרים מחנה עקורים), האם הייתה חופה יהודית מוקדמת יותר, אוניית העלייה, והמחנות של רחל במלחמה. בתיק של צבי בארולסן (T/D 430.203) רשומים 16 מסמכים, ורק 4 מהם זמינים לצפייה ברשת."],
                  ["The Israel State Archives keeps the Jewish Agency's immigrant lists for 1919–1975, by month and by ship or border crossing, with a name search. Some 1949 lists give birth year, parents and Israeli address. The archive says it holds no individual immigrant files.", "ארכיון המדינה שומר את רשימות העולים של הסוכנות היהודית משנים 1919–1975, לפי חודש ולפי אונייה או מעבר גבול, עם חיפוש לפי שם. חלק מרשימות 1949 כוללות שנת לידה, הורים וכתובת בישראל. הארכיון מציין שאין בידו תיקי פרט של עולים."],
                  ["MyHeritage published a free name index of these lists in 2023; records give the ship, arrival date, relatives travelling with them and destination. Searched 5 Dec 2026: the family is in it (arrival 19 Aug 1949, ship Anna Marie). The Israel State Archives original has not been opened yet.", "MyHeritage פרסמה ב־2023 מפתח שמות חינמי לרשימות אלה; הרישומים מציינים אונייה, תאריך הגעה, קרובים שעלו יחד ויעד. נבדק ב־5 בדצמבר 2026: המשפחה מופיעה בו (הגעה ב־19 באוגוסט 1949, האונייה אנה מרי). המקור בארכיון המדינה עדיין לא נפתח."],
                ] as B[]).map((b) => x(b))} />
                <LinkCards links={links([MH_IIL, AR_GOS3, AR_AJDC, AR_INQ, AR_INV, USHMM_BB, AR_BB, DPACS_L, ISA_OLIM, ISA_1949, MH_OLIM])} />
              </Section>
              <Section id="not-rachel" heading={x(["Records that are not her", "רישומים שאינם שלה"])}>
                <BulletList items={([
                  ["A Fortunoff video testimony, HVT-996, of a 'Rachel R.' born in Sosnowiec in 1923: that woman married her fiancé, recorded as Jack R., in April 1946.", "עדות וידאו בארכיון פורטונוף, HVT-996, של 'Rachel R.' ילידת סוסנוביץ 1923: אישה זו נישאה לארוסה, הרשום כ־Jack R., באפריל 1946."],
                  ["A Rachel in the Będzin memorial lists, daughter of Izak and Iga Gutman, who was a victim: a different person.", "רחל ברשימות הזיכרון של בנדין, בת איזק ואיגה גוטמן, שנספתה: אדם אחר."],
                ] as B[]).map((b) => x(b))} />
                <LinkCards links={links([FORT, BEDZIN])} />
              </Section>
            </Fragment>
          ) : null}
          {ra === "family" ? (
            <Fragment>
              <Section id="rachel-family" heading={x(["Her family in Sosnowiec", "משפחתה בסוסנוביץ"])} caption={x(["From the two pages Rachel filed: Kalman's, which also lists David and Karola as his children, and Malka's.", "משני הדפים שמילאה רחל: הדף של קלמן, שבו רשומים גם דוד וקרולה כילדיו, והדף של מלכה."])}>
                <div dir={dir} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                  {FAM4.map((f) => (
                    <div key={f.id} style={{ border: `1px ${f.ev === "possible" ? "dashed" : "solid"} ${C.guterman}99`, borderInlineStart: `5px solid ${C.guterman}`, borderRadius: 12, padding: "12px 14px", background: C.guterman + "0F", minWidth: 0 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{ width: 9, height: 9, borderRadius: 999, background: C.murdered, flex: "0 0 auto" }} />
                        <span style={{ ...t.font.body1, fontWeight: 600, color: t.text.primary }}>{x(f.n)}</span>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6, alignItems: "center" }}>
                        <span style={{ ...t.font.caption, color: t.text.secondary }}>{x(f.r)}</span>
                        <Badge he={he} ev={f.ev} />
                      </div>
                      <div style={{ ...t.font.body2, color: t.text.secondary, marginTop: 8 }}>{x(f.f)}</div>
                      <a href={f.rec.href} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8, ...t.font.caption, color: t.text.accent }}>{x(["Yad Vashem Page of Testimony ", "דף עד ביד ושם "]) + f.id}</a>
                    </div>
                  ))}
                </div>
                {docStrip(["The pages Rachel filed", "הדפים שמילאה רחל"], ["pot-kalman-1956", "pot-malka-1956"])}
                <Text>{x(["Kalman's parents were Yosef 'Khersh' and Sara Guterman. Kalman's year of death, 1941, is earlier than the large deportations from Sosnowiec, which began in May 1942; some men were sent to Auschwitz for labour in 1941, so the year may be right or approximate.", "הוריו של קלמן היו יוסף (Khersh) ושרה גוטרמן. שנת מותו של קלמן, 1941, מוקדמת לגירושים הגדולים מסוסנוביץ, שהחלו במאי 1942; אבל גברים אחדים נשלחו לעבודה באושוויץ ב־1941, כך שהשנה עשויה להיות נכונה או משוערת."])}</Text>
                <div><a className="btn" href={buildPath({ lang, tab: "tree", tz: "life", ra: "about", so: "records" }, "family-tree")}>{x(["Open the family tree", "לעץ המשפחה"])}</a></div>
              </Section>
              <Section id="wartime-sosnowiec" heading={x(["Wartime Sosnowiec records, 1940–1943", "רישומים מסוסנוביץ בזמן המלחמה, 1940–1943"])} caption={x(["From Zagłębie Records, a database of Sosnowiec records, searched 21 Dec 2026. The Zagłębie newspaper Zaglembier Tsaytung (1929–1937) was searched too and has no mention of this household.", "מתוך Zagłębie Records, מאגר רישומים מסוסנוביץ, שנבדק ב־21 בדצמבר 2026. גם העיתון הזגלמביאי Zaglembier Tsaytung (1929–1937) נבדק, ואין בו אזכור של משק הבית הזה."])}>
                <div dir={dir} style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                  <Badge he={he} ev="confirmed" label={x(["The household is confirmed by two wartime records", "משק הבית מאומת בשני רישומים מימי המלחמה"])} />
                </div>
                <Text>{x(["October 1940: a Judenrat support request (T64864) is addressed to Kalma Guterman at Modrzejowska 31 (Modrowgasse 31). It names his confiscated property as a shoe shop at Modrzejowska 29, which matches 'shoe merchant' on his Yad Vashem Page of Testimony. A note on the reverse, dated 7 October 1940, says that his household consists of his wife Malka Guterman and 3 minor children aged 12, 17 and 19. Together with the handwritten 'אמא' on the page Rachel filed, Malka is treated as Rachel's mother. Her maiden name remains unknown.", "אוקטובר 1940: בקשת תמיכה ליודנראט (T64864) מופנית לקלמה גוטרמן ברחוב מוג'ז'יובסקה 31 (Modrowgasse 31). הרכוש שהוחרם ממנו מתואר כחנות נעליים ברחוב מוג'ז'יובסקה 29, מה שמתאים ל'סוחר נעליים' בדף העד שלו ביד ושם. בהערה בגב הטופס, מ־7 באוקטובר 1940, נכתב שבמשק ביתו גרים אשתו מלכה גוטרמן ושלושה ילדים קטינים בני 12, 17 ו־19. יחד עם 'אמא' בכתב יד בדף שמילאה רחל, מלכה נחשבת לאמה של רחל. שם הנעורים שלה עדיין לא ידוע."])}</Text>
                <MapLinks he={he} places={PLACE_LINKS.sosnowiec.filter((place) => place.query.includes("Modrzejowska"))} />
                <div dir={dir} style={{ border: `1px solid ${t.border.default}`, borderRadius: 12, padding: "14px 16px", display: "grid", gap: 10 }}>
                  <div style={{ ...t.font.body1, fontWeight: 600, color: t.text.primary }}>{x(["Translation of the letter", "תרגום המכתב"])}</div>
                  <Text>{x(["The letter is in German. The translation below follows the front, folio 211, and the handwritten note on the reverse, folio 212. On the first scan, the left page is folio 210, a different applicant’s reverse; Kalma Guterman’s letter is the right page. On the second scan, the reverse of his letter is the left page; the right page is folio 213, a different applicant.", "המכתב כתוב בגרמנית. התרגום שלהלן עוקב אחר החזית, דף 211, ואחר ההערה בכתב יד בגב, דף 212. בסריקה הראשונה העמוד השמאלי הוא דף 210, גב הטופס של מבקש אחר; מכתבו של קלמה גוטרמן הוא העמוד הימני. בסריקה השנייה גב מכתבו הוא העמוד השמאלי; העמוד הימני הוא דף 213, מבקש אחר."])}</Text>
                  <div style={{ ...t.font.body2, fontWeight: 600, color: t.text.secondary }}>{x(["Front, folio 211", "חזית, דף 211"])}</div>
                  <Text>{x(["Head of the Councils of Elders of the Jewish Religious Communities in Eastern Upper Silesia. Sosnowitz, Marktstrasse 12. Sosnowitz, date of postmark.", "ראש מועצות הזקנים של הקהילות היהודיות בשלזיה העילית המזרחית. סוסנוביץ, מרקטשטראסה 12. סוסנוביץ, תאריך חותמת הדואר."])}</Text>
                  <Text>{x(["To: Treuhandstelle (Trusteeship Office) Sosnowitz.", "אל: לשכת הנאמנות (Treuhandstelle) סוסנוביץ."])}</Text>
                  <Text>{x(["Pursuant to the decree of the Main Trusteeship Office East (Haupttreuhandstelle Ost), Trusteeship Office Katowice, dated 20 August 1940, B.I.351-1, we request that from the property held by you in trusteeship belonging to Mr. Kalma Guterman, residing at Sosnowitz, Modrowgasse 31 (location of property: shoe shop, Sosnowitz, Modrowgasse 29), you kindly transfer as soon as possible, according to the breakdown below, a monthly sum of 32 RM (corrected in red from 36 RM), totaling 160 RM (corrected in red from 180 RM), as support for the months of May–September 1940, to our account no. 7236 at the Commerz- und Privatbank, Sosnowitz branch.", "על סמך צו לשכת הנאמנות הראשית מזרח (Haupttreuhandstelle Ost), לשכת הנאמנות קטוביץ, מיום 20 באוגוסט 1940, B.I.351-1, אנו מבקשים כי מתוך הרכוש המנוהל על ידכם בנאמנות, השייך למר קלמא גוטרמן, המתגורר בסוסנוביץ, מודרובגאסה 31 (מיקום הרכוש: חנות נעליים, סוסנוביץ, מודרובגאסה 29), תעבירו בהקדם האפשרי, על פי הפירוט מטה, סכום חודשי של 32 רייכסמארק (תוקן באדום מ־36 רייכסמארק), ובסך הכול 160 רייכסמארק (תוקן באדום מ־180 רייכסמארק), כתמיכה עבור החודשים מאי–ספטמבר 1940, לחשבוננו מס' 7236 בבנק Commerz- und Privatbank, סניף סוסנוביץ."])}</Text>
                  <Text>{x(["Signed: The Head of the Councils of Elders of the Jewish Religious Communities in Eastern Upper Silesia.", "חתום: ראש מועצות הזקנים של הקהילות היהודיות בשלזיה העילית המזרחית."])}</Text>
                  <Text>{x(["The breakdown lists the couple or head of household at 18 RM, the children at 6 RM, and a rent allowance of 8 RM. The monthly total is corrected in red from 36 RM to 32 RM.", "בפירוט רשומים הזוג או ראש משק הבית ב־18 רייכסמארק, הילדים ב־6 רייכסמארק, וקצבת שכר דירה של 8 רייכסמארק. הסכום החודשי תוקן באדום מ־36 ל־32 רייכסמארק."])}</Text>
                  <div style={{ ...t.font.body2, fontWeight: 600, color: t.text.secondary }}>{x(["Reverse, folio 212", "גב, דף 212"])}</div>
                  <Text>{x(["Handwritten note on the reverse, 7 October 1940: “In the applicant’s household live his wife Malka Guterman (18 RM) and 3 minor children aged 12, 17, and 19 (6 RM). Housing allowance (8 RM).” Total: 32 RM a month.", "הערה בכתב יד בגב הדף, 7 באוקטובר 1940: ״במשק הבית של המבקש מתגוררים אשתו מלכה גוטרמן (18 רייכסמארק) ו־3 ילדים קטינים בגילאי 12, 17 ו־19 (6 רייכסמארק). קצבת דיור (8 רייכסמארק).״ סה״כ: 32 רייכסמארק לחודש."])}</Text>
                </div>
                <Text>{x(["February 1943: Środula ghetto transfer list no. 12 (moves of 25–28 Feb 1943, dated Sosnowitz, 18 March 1943), rows 149–153, lists all five together. They were moved from Modrzejowska 31 to Stefana Okrzei 50 (Zeilenweg 50) in the Środula ghetto. The surname is typed Gutterman, one of the spellings the family remembers.", "פברואר 1943: רשימת ההעברה מס' 12 לגטו שרדולה (העברות של 25–28 בפברואר 1943, מתוארכת סוסנוביץ, 18 במרץ 1943), שורות 149–153, מונה את חמשתם יחד. הם הועברו מרחוב מוג'ז'יובסקה 31 לרחוב סטפנה אוקז'יי 50 (Zeilenweg 50) בגטו שרדולה. שם המשפחה מוקלד Gutterman, אחד האיותים הזכורים במשפחה."])}</Text>
                <MapLinks he={he} places={PLACE_LINKS.sosnowiec.filter((place) => place.query.includes("Modrzejowska 31") || place.query.includes("Okrzei"))} />
                <Table columns={[x(["Row", "שורה"]), x(["Name as typed", "השם כפי שהוקלד"]), x(["Born", "נולד/ה"]), x(["Birthplace", "מקום לידה"])]} rows={[
                  ["149", <a href="https://zaglebie-records.pages.dev/sosnowiec/lists/?lang=en#/p/I-12:149" target="_blank" rel="noreferrer" style={{ color: t.text.accent }}>{x(["Kałma (Kalman) Gutterman, Israel", "קלמה (קלמן) גוטרמן, ישראל"])}</a>, x(["20 May 1895", "20 במאי 1895"]), x(["Będzin", "בנדין"])],
                  ["150", <a href="https://zaglebie-records.pages.dev/sosnowiec/lists/?lang=en#/p/I-12:150" target="_blank" rel="noreferrer" style={{ color: t.text.accent }}>{x(["Małka Gutterman, Sara", "מלכה גוטרמן, שרה"])}</a>, x(["17 March 1895", "17 במרץ 1895"]), x(["Będzin", "בנדין"])],
                  ["151", <a href="https://zaglebie-records.pages.dev/sosnowiec/lists/?lang=en#/p/I-12:151" target="_blank" rel="noreferrer" style={{ color: t.text.accent }}>{x(["Rachela Gutterman, Sara", "רחלה גוטרמן, שרה"])}</a>, x(["25 May 1920", "25 במאי 1920"]), x(["Sosnowiec", "סוסנוביץ"])],
                  ["152", <a href="https://zaglebie-records.pages.dev/sosnowiec/lists/?lang=en#/p/I-12:152" target="_blank" rel="noreferrer" style={{ color: t.text.accent }}>{x(["Dawid Gutterman, Israel", "דוד גוטרמן, ישראל"])}</a>, x(["10 August 1922", "10 באוגוסט 1922"]), x(["Sosnowiec", "סוסנוביץ"])],
                  ["153", <a href="https://zaglebie-records.pages.dev/sosnowiec/lists/?lang=en#/p/I-12:153" target="_blank" rel="noreferrer" style={{ color: t.text.accent }}>{x(["Karola Gutterman, Sara", "קרולה גוטרמן, שרה"])}</a>, x(["26 March 1927", "26 במרץ 1927"]), x(["Sosnowiec", "סוסנוביץ"])],
                ]} />
                <Text>{x(["All five share the previous address Modrzejowska 31 and the new address Stefana Okrzei 50. The father, the wife and the three children Rachela, Dawid and Karola in one household are too specific to be a coincidence.", "לחמשתם אותה כתובת קודמת, מוג'ז'יובסקה 31, ואותה כתובת חדשה, סטפנה אוקז'יי 50. האב, האישה ושלושת הילדים רחלה, דוד וקרולה במשק בית אחד הם צירוף ייחודי מכדי להיות מקרי."])}</Text>
                <div dir={dir} style={{ border: `1px solid ${t.border.default}`, borderInlineStart: `3px solid ${C.pending}`, borderRadius: 12, padding: "12px 14px" }}>
                  <div style={{ ...t.font.body1, fontWeight: 600, color: t.text.primary }}>{x(["Where these records differ from the earlier sources", "היכן הרישומים האלה שונים מהמקורות הקודמים"])}</div>
                  {ul([
                    ["Rachela’s birth: the 1943 list types 25.5.1920, while her postwar DP and IRO cards give 25.5.1923. The day and month are the same. The October 1940 note lists three children aged 12, 17 and 19. Those ages do not settle which birth year is right.", "לידתה של רחלה: ברשימת 1943 מוקלד 25.5.1920, ואילו בכרטיסי העקורים וה־IRO שלה מאחרי המלחמה כתוב 25.5.1923. היום והחודש זהים. בהערה מאוקטובר 1940 רשומים שלושה ילדים בני 12, 17 ו־19. הגילים האלה אינם מכריעים איזו שנת לידה נכונה."],
                    ["Kalman and Malka: the 1943 list gives both as born in 1895 in Będzin (Kałma 20.5.1895, Małka 17.3.1895). The Yad Vashem Pages of Testimony give Kalman as born 1887 in Sosnowiec and Malka as born 1890 in Chrzanów.", "קלמן ומלכה: ברשימת 1943 שניהם רשומים כילידי 1895 בבנדין (קלמה 20.5.1895, מלכה 17.3.1895). בדפי העד ביד ושם קלמן רשום כיליד 1887 בסוסנוביץ ומלכה כילידת 1890 בחז'נוב."],
                    ["Kalman’s death: he is listed alive in Sosnowiec in February 1943, while his Page of Testimony gives ‘Auschwitz 1941’.", "מותו של קלמן: הוא רשום כחי בסוסנוביץ בפברואר 1943, ואילו בדף העד שלו כתוב ׳אושוויץ 1941׳."],
                  ])}
                </div>
                <DocumentSpread he={he} docs={spreadDocs} activeId={folio} onSelect={setFolio} onZoom={openDoc} translation={spreadTranslation} mobilePane={spreadPane} onPane={setSpreadPane} />
                <MapLinks he={he} places={PLACE_LINKS.sosnowiec} />
                <LinkCards links={links([ZAG_REQ, ZAG_LIST])} />
                {srcLine([ZAG_REQ, ZAG_LIST])}
              </Section>
              <Section id="other-gutermans" heading={x(["Other Sosnowiec Gutermans", "בני גוטרמן נוספים מסוסנוביץ"])} caption={x(["Not yet opened. None has been shown to belong to Rachel's household.", "טרם נפתחו. לא הוכח שמי מהם שייך לבית של רחל."])}>
                <div dir={dir} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {([["Braindel", "ברנדל"], ["Chaim, b. 1911", "חיים, יליד 1911"], ["Moniek Moshe, b. 1915", "מוניק משה, יליד 1915"], ["Rozia Shoshana", "רוזיה שושנה"], ["Jakub, b. 1928", "יעקב, יליד 1928"], ["Fela, b. 1919", "פלה, ילידת 1919"], ["Rozalja, b. 1896", "רוזליה, ילידת 1896"], ["Gitl Tova, b. 1901", "גיטל טובה, ילידת 1901"], ["Another Kalman", "קלמן נוסף"], ["Duplicate pages for Karola and David", "דפים כפולים לקרולה ולדוד"]] as B[]).map((n) => (
                    <span key={n[0]} className="static-card" style={{ display: "inline-flex", alignItems: "center", gap: 6, ...t.font.label, padding: "4px 12px", borderRadius: 999, border: `1px dashed ${C.pending}`, color: t.text.primary }}>
                      <span style={{ width: 7, height: 7, borderRadius: 999, border: `1.5px solid ${C.guterman}` }} />{x(n)}
                    </span>
                  ))}
                </div>
                <BulletList items={([
                  ["Rakhel Gutman (8929279) is listed as a victim. Check that it is not a mis-filed record for Rachel, who survived.", "רחל גוטמן (8929279) רשומה כנספית. יש לבדוק שאין זה רישום שגוי של רחל, ששרדה."],
                  ["A second page of results under Rachel as a data submitter, with nine more items, has not been opened yet.", "עמוד שני של תוצאות שבהן רחל היא ממלאת הדף, עם תשעה פריטים נוספים, טרם נפתח."],
                  ["JRI-Poland, searched 5 Dec 2026: no Kalman, Malka, Rachel, David or Karola Guterman in the Sosnowiec indexes (1901–1909 vital records, residents' books) or in Chrzanów. The indexes cover only some years, so this does not rule them out.", "JRI-Poland, נבדק ב־5 בדצמבר 2026: אין קלמן, מלכה, רחל, דוד או קרולה גוטרמן באינדקסים של סוסנוביץ (רישומי אוכלוסין 1901–1909, ספרי תושבים) או של חז'נוב. האינדקסים מכסים רק חלק מהשנים, ולכן אין בכך כדי לשלול אותם."],
                  ["The Pinkas Zagłębie necrology lists a Gutman Lajele and a Gutman Shlomo, with nothing that ties them to this family.", "רשימת הנספים בפנקס זגלמביה מונה את Lajele גוטמן ושלמה גוטמן, בלי דבר שקושר אותם למשפחה זו."],
                ] as B[]).map((b) => x(b))} />
                <LinkCards links={links([RGUTMAN, ZAG, JRI_SEARCH])} />
              </Section>
            </Fragment>
          ) : null}
          {ra === "town" ? (
            <Section id="sosnowiec-war" heading={x(["Sosnowiec during the war", "סוסנוביץ בזמן המלחמה"])} caption={x(["Town history, not Rachel's own story. Select a stage to open it in place.", "תולדות העיר, לא סיפורה האישי של רחל. בחרו שלב כדי לפתוח אותו במקום."])}>
              <div className="route-stack" dir={dir}>
                {STAGES.map((g, i) => {
                  const on = i === stage;
                  return (
                    <div key={g.w[0]} className="route-stop" data-open={on ? "true" : "false"}>
                      <button type="button" className="stop-toggle stage-chip" onClick={() => setStage(i)} aria-pressed={on} aria-expanded={on}>
                        <span className="stop-index" style={{ background: C.guterman }}>{i + 1}</span>
                        <span style={{ ...t.font.body2, fontWeight: 600, flex: 1, textAlign: "start" }}>{x(g.w)}</span>
                        <span className="tap-hint">{on ? x(["Open", "פתוח"]) : x(["Show stage", "הצגת השלב"])} <span className="chevron" aria-hidden="true">▾</span></span>
                      </button>
                      {on ? (
                        <div className="stop-body">
                          <div style={{ ...t.font.heading3, color: t.text.primary }}>{x(g.ti)}</div>
                          <div style={{ ...t.font.body2, color: t.text.primary, marginTop: 6 }}>{x(g.tx)}</div>
                          {srcLine(g.ls)}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <div dir={dir} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                <Button label={x(["Previous", "הקודם"])} disabled={stage === 0} onClick={() => setStage(Math.max(0, stage - 1))} />
                <Button label={x(["Next", "הבא"])} variant="primary" disabled={stage === STAGES.length - 1} onClick={() => setStage(Math.min(STAGES.length - 1, stage + 1))} />
              </div>
              <LinkCards links={links([SOS_VS, SOS_GHETTO, SOS_STADIUM, SOS_PINKAS, SOS_YIZKOR, JRI_SOS])} />
            </Section>
          ) : null}
        </Fragment>
      ) : null}

      {tab === "tree" ? (
        <Fragment>
          <Section id="family-tree" heading={x(["Family tree: Goldblum, Guterman, Studinski and Gerber", "עץ המשפחה: גולדבלום, גוטרמן, סטודינסקי וגרבר"])} caption={x(["Maternal Goldblum–Guterman and paternal Studinski–Gerber meet in Gidon. Select anyone to open their details. Colour the tree by fate, by how strong the evidence is, or by family branch. Unnamed relatives from Tzvi's testimony are labeled and given no invented names.", "גולדבלום–גוטרמן מצד האם וסטודינסקי–גרבר מצד האב נפגשים בגדעון. בחרו אדם כדי לפתוח את פרטיו. צבעו את העץ לפי גורל, לפי חוזק הראיות או לפי ענף המשפחה. קרובים חסרי שם מעדותו של צבי מסומנים, בלי שמות מומצאים."])}>
            <div dir={dir} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
              <Segmented options={[{ value: "fate", label: x(["Colour by fate", "צבע לפי גורל"]) }, { value: "evidence", label: x(["By evidence", "לפי ראיות"]) }, { value: "branch", label: x(["By branch", "לפי ענף"]) }]} value={mode} onChange={(v: string) => setMode(v)} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                {legendItems.map((l) => keyItem(x(l.l), l.col, l.hollow || l.dashed, l.dashed))}
              </div>
            </div>
            <div dir={dir} style={{ marginTop: 12 }}>
              <Segmented options={[
                { value: "all", label: x(["All branches", "כל הענפים"]) },
                { value: "maternal", label: x(["Maternal", "מצד האם"]) },
                { value: "goldblum", label: x(["Goldblum", "גולדבלום"]) },
                { value: "guterman", label: x(["Guterman", "גוטרמן"]) },
                { value: "paternal", label: x(["Paternal", "מצד האב"]) },
                { value: "studinski", label: x(["Studinski", "סטודינסקי"]) },
                { value: "gerber", label: x(["Gerber", "גרבר"]) },
                { value: "join", label: x(["Joining generation", "דור החיבור"]) },
              ]} value={treeSide} onChange={(v: string) => setTreeSide(v)} />
            </div>
            <div className={`tree-board${treeSide === "all" ? "" : " is-filtered"}`} dir={dir} style={{ marginTop: 16 }}>
              {showBranch("goldblum") ? (
              <div className="tree-branch" data-branch="goldblum">
                <h3>{x(["Goldblum", "גולדבלום"])}</h3>
                <p className="caption">{x(["Lipno · Tzvi's family", "ליפנו · משפחת צבי"])}</p>
                <div className="tree-lineages" dir={dir}>
                  <div className="tree-lineage">
                    <div className="gen-label">{x(["Father's father, unnamed", "אבי האב, ללא שם"])}</div>
                    {row(["aharon-father"], "gold")}
                    {vline}
                    <div className="gen-label">{x(["Father", "אב"])}</div>
                    {row(["aharon"], "gold")}
                  </div>
                  <div className="tree-lineage">
                    <div className="gen-label">{x(["Mother's parents", "הורי האם"])}</div>
                    {row(["hershkorn"], "gold")}
                    {vline}
                    <div className="gen-label">{x(["Mother", "אם"])}</div>
                    {row(["bela"], "gold")}
                  </div>
                </div>
                <p className="caption tree-join-note">{x(["Aharon and Bela Malka married.", "אהרן ובלה מלכה נישאו."])}</p>
                {vline}
                <div className="gen-label">{x(["Children", "ילדים"])}</div>
                {kids(GOLDBLUM_KIDS, "gold")}
                <div className="tree-collateral" dir={dir}>
                  <div className="gen-label">{x(["Collateral relatives, off the parent–child line", "קרובים צדדיים, מחוץ לקו ההורים־ילדים"])}</div>
                  <p className="caption">{x(["From Tzvi's testimony. Aharon's siblings and the widow belong with the parents' generation; Bela Malka's Lipno relatives include her siblings and cousins. Shown beside the line, not as a generation between parents and children. No names were given.", "מעדותו של צבי. אחיו של אהרן והאלמנה שייכים לדור ההורים; קרוביה של בלה מלכה בליפנו כוללים את אחיה, אחיותיה ובני דודיה. מוצגים לצד הקו, לא כדור בין הורים לילדים. לא נמסרו שמות."])}</p>
                  {row(["aharon-siblings", "aharon-widow", "bela-kin"], "gold")}
                </div>
              </div>
              ) : null}
              {showBranch("guterman") ? (
              <div className="tree-branch" data-branch="guterman">
                <h3>{x(["Guterman", "גוטרמן"])}</h3>
                <p className="caption">{x(["Sosnowiec · Rachel's family", "סוסנוביץ · משפחת רחל"])}</p>
                <div className="gen-label">{x(["Grandparents", "סבים"])}</div>
                {row(["gutgp"], "gut")}
                {vline}
                <div className="gen-label">{x(["Parents", "הורים"])}</div>
                {row(["kalman", "malka"], "gut", ["married", "נשואים"])}
                {vline}
                <div className="gen-label">{x(["Children", "ילדים"])}</div>
                {kids(GUTERMAN_KIDS, "gut")}
              </div>
              ) : null}
              {showBranch("studinski") ? (
              <div className="tree-branch" data-branch="studinski">
                <h3>{x(["Studinski", "סטודינסקי"])}</h3>
                <p className="caption">{x(["Berlin / Germany / Tel Aviv · Gidon's father's family", "ברלין / גרמניה / תל אביב · משפחת אביו של גדעון"])}</p>
                <div className="gen-label">{x(["Great-grandparents", "סבא רבא וסבתא רבתא"])}</div>
                {row(["aryeh", "esther"], "stu", ["married", "נשואים"])}
                {vline}
                <div className="gen-label">{x(["Grandfather", "סבא"])}</div>
                {row(["gidon-sr"], "stu")}
                {vline}
                <div className="gen-label">{x(["Son", "בן"])}</div>
                {row(["ofer"], "stu")}
              </div>
              ) : null}
              {showBranch("gerber") ? (
              <div className="tree-branch" data-branch="gerber">
                <h3>{x(["Gerber", "גרבר"])}</h3>
                <p className="caption">{x(["Tel Aviv · Rimona's family", "תל אביב · משפחתה של רימונה"])}</p>
                <div className="gen-label">{x(["Great-grandparents", "סבא רבא וסבתא רבתא"])}</div>
                {row(["shlomo", "sarah"], "ger", ["married", "נשואים"])}
                {vline}
                <div className="gen-label">{x(["Grandmother", "סבתא"])}</div>
                {row(["rimona"], "ger")}
              </div>
              ) : null}
              {showBranch("join") || treeSide === "all" || treeSide === "maternal" || treeSide === "paternal" ? (
              <div className="tree-branch tree-join" data-branch="join">
                <h3>{x(["The two halves meet", "שני החצאים נפגשים"])}</h3>
                <p className="caption">{x(["Maternal Goldblum–Guterman and paternal Studinski–Gerber", "גולדבלום–גוטרמן מצד האם וסטודינסקי–גרבר מצד האב"])}</p>
                <div className="tree-peers" dir={dir}>
                  <div className="tree-peer">
                    <div className="gen-label">{x(["Maternal grandparents", "סבא וסבתא מצד האם"])}</div>
                    {row(["tzvi", "rachel"], "after", ["married", "נשואים"])}
                    {vline}
                    <div className="gen-label">{x(["Daughters of Tzvi and Rachel", "בנותיהם של צבי ורחל"])}</div>
                    {row(["belad", "avivit"], "after", ["sisters", "אחיות"])}
                  </div>
                  <div className="tree-peer">
                    <div className="gen-label">{x(["Paternal grandparents", "סבא וסבתא מצד האב"])}</div>
                    {row(["gidon-sr", "rimona"], "after", ["married", "נשואים"])}
                    {vline}
                    <div className="gen-label">{x(["Son of Gidon and Rimona", "בנם של גדעון ורימונה"])}</div>
                    {row(["ofer"], "after")}
                  </div>
                </div>
                <p className="caption tree-join-note">{x(["Bela is Avivit's sister. Avivit and Ofer are Gidon's parents.", "בלה היא אחותה של אביבית. אביבית ועופר הם הוריו של גדעון."])}</p>
                <div className="gen-label">{x(["Parents", "הורים"])}</div>
                {row(["avivit", "ofer"], "after", ["married", "נשואים"])}
                {vline}
                <div className="gen-label">{x(["Gidon", "גדעון"])}</div>
                {row(["gidon"], "after")}
              </div>
              ) : null}
            </div>
            {treeOpen ? <Sheet closeLabel={x(["Close", "סגירה"])} onClose={() => setTreeOpen(false)}>{personDetail}</Sheet> : null}
          </Section>
          <Section id="everyone" heading={x(["Everyone at a glance", "כולם במבט אחד"])} caption={he ? `מוצגים ${listPeople.length} מתוך ${PEOPLE.length} רשומות.` : `Showing ${listPeople.length} of ${PEOPLE.length} entries.`}>
            <Segmented options={[
              { value: "all", label: x(["Everyone", "כולם"]), count: PEOPLE.length },
              { value: "goldblum", label: x(["Goldblum", "גולדבלום"]), count: sideCount("goldblum") },
              { value: "guterman", label: x(["Guterman", "גוטרמן"]), count: sideCount("guterman") },
              { value: "studinski", label: x(["Studinski", "סטודינסקי"]), count: sideCount("studinski") },
              { value: "gerber", label: x(["Gerber", "גרבר"]), count: sideCount("gerber") },
              { value: "next", label: x(["Next generation", "הדור הבא"]), count: sideCount("next") },
            ]} value={side} onChange={(v: string) => setSide(v)} />
            <Table columns={[x(["Person", "אדם"]), x(["Relationship", "קרבה"]), x(["In brief", "בקצרה"]), x(["Fate", "גורל"]), x(["Evidence", "ראיות"])]}
              rows={listPeople.map((p) => [x(p.n), x(p.role), x(p.line), <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>{fateDot(p.fate)}{x(FATE_ONE[p.fate])}</span>, <Badge he={he} ev={p.ev} />])} />
            <Text>{x(["Facts come from Yad Vashem Pages of Testimony, mostly filed by Tzvi and Rachel themselves, from Tzvi's survivor registration and video testimony, from his 1988 memoir, from the 1953 marriage certificate, and from the Gush Dan burial list. Unnamed relatives are taken from the 2006 testimony and are not given invented names. Grouped cards, such as a couple or unnamed siblings, count as one entry.", "העובדות לקוחות מדפי עד ביד ושם, רובם שמילאו צבי ורחל עצמם, מרישום הניצולים ועדות הווידאו של צבי, מזיכרונותיו מ־1988, מתעודת הנישואים מ־1953 ומרשימת הקבורה של גוש דן. קרובים חסרי שם לקוחים מהעדות מ־2006 ואינם מקבלים שמות מומצאים. כרטיס מקובץ, כמו זוג או אחים חסרי שם, נספר כרשומה אחת."])}</Text>
          </Section>
        </Fragment>
      ) : null}

      {tab === "map" ? (
        <Section id="route-map" heading={x(["The route", "המסלול"])} caption={x(["Every station is on the map at the start. Choose a marker or a station to zoom in. Show all stations brings the whole journey back.", "כל התחנות מופיעות במפה כבר בהתחלה. בחרו סימון או תחנה כדי להתקרב. הצגת כל התחנות מחזירה את המסלול כולו."])}>
          <RouteMap he={he} selected={mapKey} onSelect={(key: string) => setMapKey(key)} story={mapStory} />
        </Section>
      ) : null}

      {tab === "timeline" ? (
        <Fragment>
          <Section id="routes" heading={x(["Routes", "מסלולים"])} caption={x(["The map opens on every station. Choose a station to zoom in and filter the timeline.", "המפה נפתחת על כל התחנות. בחרו תחנה כדי להתקרב ולסנן את ציר הזמן."])}>
            <RouteMap he={he} selected={mapKey} onSelect={(key: string) => { setMapKey(key); if (!key) setPlace("all"); else if (key !== "goslar") setPlace(key); }} story={mapStory} />
            <div style={{ display: "grid", gap: 16, marginTop: 16 }}>
              {routeStrip(["Tzvi's path", "דרכו של צבי"], C.goldblum, ROUTE)}
              {routeStrip(["Rachel's path", "דרכה של רחל"], C.guterman, RACHEL_ROUTE)}
            </div>
            {place !== "all" ? (
              <div className="inline-detail" role="status">
                <span>{he ? `ציר הזמן למטה מסונן לפי ${x(PL(place))}: ${shown.length} אירועים.` : `The timeline below is filtered to ${x(PL(place))}: ${shown.length} events.`}</span>
                <div style={{ marginTop: 8 }}><Button label={x(["Clear place filter", "ביטול סינון המקום"])} onClick={() => setPlace("all")} /></div>
              </div>
            ) : null}
            <Text>{x(["Not shown on Tzvi's route: digging at the Soviet–Polish border (1940–1942, he returned to Piotrków) and the Chrzanów ghetto, which his registration lists without a date.", "לא מופיעים במסלול של צבי: החפירה בגבול הסובייטי-פולני (1940–1942, הוא חזר לפיוטרקוב) וגטו חז'נוב, שמופיע ברישום שלו ללא תאריך."])}</Text>
          </Section>
          <Section id="timeline" heading={x(["Timeline", "ציר הזמן"])}>
            <div dir={dir} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
              <Select label={x(["Person", "אדם"])} value={who} onChange={(v: string) => setWho(v)} options={[{ value: "all", label: x(["Everyone", "כולם"]) }, ...(Object.keys(WHO_L) as Who[]).map((k) => ({ value: k, label: x(WHO_L[k]) }))]} />
              <Select label={x(["Place", "מקום"])} value={place} onChange={(v: string) => setPlace(v)} options={[{ value: "all", label: x(["All places", "כל המקומות"]) }, ...PLACES.map((p) => ({ value: p.key, label: x(p.l) }))]} />
              <Toggle label={x(["Show town history", "הצגת תולדות הערים"])} value={hist} onChange={(v: boolean) => setHist(v)} />
              <Button label={x(["Reset", "איפוס"])} icon="refresh" onClick={() => { setWho("all"); setPlace("all"); setHist(true); }} />
            </div>
            <div style={{ ...t.font.caption, color: t.text.tertiary, marginTop: 10 }}>{he ? `מוצגים ${shown.length} מתוך ${EVENTS.length} אירועים.` : `Showing ${shown.length} of ${EVENTS.length} events.`}</div>
            <div dir={dir} style={{ marginTop: 16 }}>
              {shown.map((e, i) => {
                const id = e.w[0] + e.ti[0];
                const open = openEvent === id;
                const year = (e.w[0].match(/\d{4}/) || ["—"])[0];
                const prevYear = i > 0 ? ((shown[i - 1].w[0].match(/\d{4}/) || [""])[0]) : "";
                const era = !prevYear || year.slice(0, 3) !== prevYear.slice(0, 3) || (year < "1939" && prevYear >= "1939") ? year : "";
                const docs = (EV_DOCS[e.ti[0]] || []).map((docId) => docOf(docId)).filter((d): d is Doc => !!d).slice(0, 3);
                return (
                  <Fragment key={id}>
                    {era && (i === 0 || year !== prevYear) ? <h3 className="era">{year < "1939" ? x(["Before the war", "לפני המלחמה"]) : year < "1945" ? x(["The war years", "שנות המלחמה"]) : year < "1949" ? x(["After liberation", "אחרי השחרור"]) : x(["Israel", "ישראל"])}</h3> : null}
                    <article className="story-event">
                      <div className="year-mark">{x(e.w)}</div>
                      <div>
                        <button type="button" className="event-card" aria-expanded={open} onClick={() => setOpenEvent(open ? "" : id)}>
                          <h3>{x(e.ti)}</h3>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                            <Badge he={he} ev={e.ev} />
                            {e.pl.map((p) => <span key={p} className="tap-hint">{x(PL(p))}</span>)}
                            <span className="tap-hint">{open ? x(["Hide details", "הסתרת פרטים"]) : x(["Show details", "הצגת פרטים"])}</span>
                          </div>
                          {docs.length ? <div className="event-thumbs">{docs.map((d) => <Image key={d.id} src={d.src} alt={x(d.short)} ratio="4/5" />)}</div> : null}
                        </button>
                        {open ? (
                          <div className="inline-detail">
                            <p>{x(e.d)}</p>
                            {e.ti[0] === "The Goldblums are registered in Goslar" || e.ti[0] === "Tzvi and Rachel marry in a civil ceremony in Goslar" ? <MapLinks he={he} places={PLACE_LINKS.goslar} /> : null}
                            {e.ti[0] === "Tzvi and Rachel marry in a civil ceremony in Goslar" ? <div style={{ ...t.font.caption, color: t.text.tertiary, marginTop: 8 }}>{x(["Sources: written replies dated 11 December 2026 from the Stadtarchiv Goslar and the Standesamt Goslar. The certificate itself has not been seen.", "מקורות: תשובות בכתב מ־11 בדצמבר 2026 מארכיון העיר גוסלר וממשרד הרישום בגוסלר. התעודה עצמה לא נראתה."])}</div> : null}
                            {e.ti[0] === "Tzvi builds a new life: Pardesiya, Netanya, Bank Hapoalim" ? <MapLinks he={he} places={PLACE_LINKS.israel} /> : null}
                            {e.ti[0] === "Tzvi Goldblum dies in Israel" ? <MapLinks he={he} places={PLACE_LINKS.israel.filter((place) => place.query.includes("cemetery") || place.query.includes("Netanya, Israel"))} /> : null}
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                              {e.who.map((w) => <span key={w} style={{ ...t.font.caption, padding: "1px 8px", borderRadius: 999, background: WHO_COL[w] + "26" }}>{x(WHO_L[w])}</span>)}
                              {e.pl.map((p) => <button key={p} type="button" className="place-chip btn" aria-pressed={place === p} onClick={() => setPlace(place === p ? "all" : p)}>{x(PL(p))} · {x(["filter", "סינון"])}</button>)}
                            </div>
                            {e.pl.includes(place) && place !== "all" ? <div className="tap-hint" role="status">{he ? `ציר הזמן מסונן לפי ${x(PL(place))}.` : `Timeline filtered to ${x(PL(place))}.`}</div> : null}
                            {e.ti[0] === "Tzvi and Rachel marry in a civil ceremony in Goslar" ? null : srcLine(e.src)}
                            {EV_DOCS[e.ti[0]] ? <div style={{ marginTop: 10 }}>{thumbs(EV_DOCS[e.ti[0]], true)}</div> : null}
                          </div>
                        ) : null}
                      </div>
                    </article>
                  </Fragment>
                );
              })}
            </div>
            <Text>{x(["Most family dates come from Yad Vashem Pages of Testimony, which usually give only a year. Matching a death to a specific deportation is an inference and is labelled as one. Town history comes from Virtual Shtetl, Pinkas Hakehillot and Yad Vashem community pages.", "רוב התאריכים המשפחתיים לקוחים מדפי עד ביד ושם, שבדרך כלל מציינים רק שנה. שיוך מוות לגירוש מסוים הוא הסקה ומסומן ככזה. תולדות הערים לקוחות מווירטואל שטטל, מפנקס הקהילות ומדפי הקהילות של יד ושם."])}</Text>
          </Section>
        </Fragment>
      ) : null}

      {tab === "sources" ? (
        <Fragment>
          <Section id="document-library" heading={x(["Document library", "ספריית המסמכים"])} caption={x(["Filter by person and by era. Each card opens the scan, and the 1940 letter and 1943 list also open their translations.", "סננו לפי אדם ולפי תקופה. כל כרטיס פותח את הסריקה, ולמכתב מ־1940 ולרשימה מ־1943 יש גם תרגום."])}>
            <div className="doc-filters" dir={dir}>
              <div className="doc-filter-row" role="group" aria-label={x(["Filter by person", "סינון לפי אדם"])}>
                {([["all", ["All", "הכול"]], ["tzvi", ["Tzvi (Goldblum)", "צבי (גולדבלום)"]], ["rachel", ["Rachel (Guterman)", "רחל (גוטרמן)"]], ["together", ["Together (1946–49)", "יחד (1946–1949)"]]] as [string, B][]).map(([value, label]) => (
                  <button key={value} type="button" className="btn" aria-pressed={libWho === value} onClick={() => setLibWho(value)}>{x(label)}</button>
                ))}
              </div>
              <div className="doc-filter-row" role="group" aria-label={x(["Filter by era", "סינון לפי תקופה"])}>
                {([["all", ["All eras", "כל התקופות"]], ["wartime", ["Pre-war & Wartime (1917–1945)", "לפני המלחמה ובמלחמה (1917–1945)"]], ["dp", ["Post-war DP Years (1946–1949)", "שנות העקורים אחרי המלחמה (1946–1949)"]], ["later", ["Memoirs & Later", "זיכרונות ומאוחר יותר"]]] as [string, B][]).map(([value, label]) => (
                  <button key={value} type="button" className="btn" aria-pressed={libEra === value} onClick={() => setLibEra(value)}>{x(label)}</button>
                ))}
              </div>
            </div>
            <p className="doc-count" role="status">{he ? `מוצגים ${libraryDocs.length} מסמכים` : `Showing ${libraryDocs.length} documents`}</p>
            {thumbs(libraryDocs.map((d) => d.id))}
          </Section>
          {sub(so, setSo, [["records", ["Records", "רישומים"]], ["docs", ["Documents", "מסמכים"]], ["differ", ["Where sources differ", "היכן המקורות חלוקים"]], ["todo", ["To do & questions", "משימות ושאלות"]], ["versions", ["Versions", "גרסאות"]]], (value) => buildPath({ lang, tab: "sources", tz: "life", ra: "about", so: value }))}
          {so === "records" ? (
            <Fragment>
              <Section id="evidence-labels" heading={x(["How facts are labelled", "איך מסומנות העובדות"])}>
                <div dir={dir} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 10 }}>
                  {([
                    ["confirmed", ["In a record that matches what the family knows, or filed by the person it concerns.", "מופיע ברישום שתואם את מה שהמשפחה יודעת, או שמולא בידי האדם הנוגע בדבר."]],
                    ["probable", ["Strongly suggested by a record, but not spelled out; for example a page Rachel filed that gives no relationship.", "עולה בבירור מרישום אך לא נאמר במפורש; למשל דף שמילאה רחל בלי לציין קרבה."]],
                    ["memoir", ["From Tzvi's own 1988 account: one personal source, written from memory decades later.", "מתוך עדותו של צבי מ־1988: מקור אישי אחד, שנכתב מהזיכרון עשרות שנים אחר כך."]],
                    ["possible", ["An inference: how records seem to fit together. No source states it.", "הסקה: האופן שבו הרישומים נראים מתחברים. שום מקור אינו אומר זאת."]],
                    ["pending", ["Not yet opened or looked up.", "טרם נפתח או נבדק."]],
                    ["family", ["Told by the family (Gidon Studinski, 5 Dec 2026). Family knowledge, not yet backed by a record found here.", "סופר בידי המשפחה (גדעון, 5 בדצמבר 2026). ידיעה משפחתית, שעדיין לא נמצא לה רישום כאן."]],
                    ["context", ["Town history from Virtual Shtetl, Pinkas Hakehillot or Yad Vashem, not the family's own records.", "תולדות העיר מווירטואל שטטל, מפנקס הקהילות או מיד ושם, ולא רישומי המשפחה עצמה."]],
                  ] as [Ev, B][]).map(([ev, txt]) => (
                    <div key={ev} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", borderRadius: 12, border: `1px solid ${t.border.default}` }}>
                      <Badge he={he} ev={ev} />
                      <span style={{ ...t.font.body2, color: t.text.secondary }}>{x(txt)}</span>
                    </div>
                  ))}
                </div>
                <Text>{x(["A Page of Testimony is a Yad Vashem form a relative fills in to commemorate a victim. Tzvi filed the pages for his parents and siblings, and Rachel filed those for her family; the pages show no filing city or year. Yad Vashem blocks automated reading, so its pages were read in a browser session and relayed.", "דף עד הוא טופס של יד ושם שקרוב משפחה ממלא להנצחת נספה. צבי מילא את הדפים להוריו ולאחיו, ורחל את הדפים למשפחתה; בדפים לא מופיעים עיר או שנת המילוי. יד ושם חוסם קריאה אוטומטית, ולכן הדפים נקראו בדפדפן והועברו. איות עברי של שמות שמופיעים רק באותיות לטיניות הוא תעתיק שלנו."])}</Text>
              </Section>
              <Section id="all-records" heading={x(["All records", "כל הרישומים"])}>
                <div dir={dir} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
                  <Segmented options={[{ value: "all", label: x(["All", "הכול"]), count: RECS.length }, ...(Object.keys(FAM_L) as Fam[]).map((f) => ({ value: f, label: x(FAM_L[f]), count: famCount(f) }))]} value={fam} onChange={(v: string) => setFam(v)} />
                  <Select label={x(["Type", "סוג"])} value={kind} onChange={(v: string) => setKind(v)} options={[{ value: "all", label: x(["All types", "כל הסוגים"]) }, ...(Object.keys(KIND_L) as Kind[]).map((k) => ({ value: k, label: x(KIND_L[k]) }))]} />
                  <Select label={x(["Status", "מצב"])} value={st} onChange={(v: string) => setSt(v)} options={[{ value: "all", label: x(["Any status", "כל מצב"]) }, ...(Object.keys(ST_L) as St[]).map((k) => ({ value: k, label: x(ST_L[k].l) }))]} />
                </div>
                <div className="filter-status" role="status">{he ? `מוצגים ${recRows.length} מתוך ${RECS.length} רישומים.` : `Showing ${recRows.length} of ${RECS.length} records.`}</div>
                <Table columns={[x(["Record", "רישום"]), x(["Family", "משפחה"]), x(["Type", "סוג"]), x(["Status", "מצב"]), x(["Notes", "הערות"])]}
                  rows={recRows.map((r) => [
                    <a href={r[0].href} target="_blank" rel="noreferrer" style={{ color: t.text.accent }}>{x(r[0].t)}</a>,
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: FAM_COL[r[1]] }} />{x(FAM_L[r[1]])}</span>,
                    x(KIND_L[r[2]]),
                    <Badge he={he} ev={ST_L[r[3]].ev} label={x(ST_L[r[3]].l)} />,
                    x(r[4]),
                  ])} />
                <Text>{he ? `מוצגים ${recRows.length} מתוך ${RECS.length} רישומים. הושמט במכוון: 'סיפורה של עיר אחת', על משפחת גולדבלום שנספתה בסולייוב, כי שום דבר אינו קושר אותה למשפחה זו.` : `Showing ${recRows.length} of ${RECS.length} records. Deliberately left out: "A Tale of One City", about a Goldblum family annihilated in Sulejów, because nothing ties it to this family.`}</Text>
              </Section>
              <Section id="relative-trees" heading={x(["Relatives' family trees", "עצי משפחה של קרובים"])} caption={x(["MyHeritage, searched 5 Dec 2026 on a free account. The contents of these trees are masked on the free plan, so everything below is a claim by someone else's tree: possible until a record backs it.", "MyHeritage, נבדק ב־5 בדצמבר 2026 בחשבון חינמי. תוכן העצים האלה מוסתר בתוכנית החינמית, ולכן כל מה שמופיע כאן הוא טענה בעץ של מישהו אחר: אפשרי עד שרישום תומך בו."])}>
                <Table columns={[x(["Tree", "עץ"]), x(["Managed by", "מנהל/ת העץ"]), x(["Includes", "כולל"])]} rows={([
                  [["'סנדרוביץ Web Site'", "'סנדרוביץ Web Site'"], ["Efrat Sandrowitz", "Efrat Sandrowitz"], ["Tzvi and/or Rachel", "צבי ו/או רחל"]],
                  [["Name not noted", "שם העץ לא נרשם"], ["Reuven Sheinfeld", "Reuven Sheinfeld"], ["Tzvi and/or Rachel", "צבי ו/או רחל"]],
                  [["'Bendzin'", "'Bendzin'"], ["Anszel Bendiner", "Anszel Bendiner"], ["Tzvi and/or Rachel; gives Kałman as born 1895", "צבי ו/או רחל; נותן את קלמן כילוד 1895"]],
                  [["'Mabille'", "'Mabille'"], ["Ginette Turczynski", "Ginette Turczynski"], ["Tzvi and/or Rachel", "צבי ו/או רחל"]],
                  [["'Aviner Web Site'", "'Aviner Web Site'"], ["Shraga Aviner", "Shraga Aviner"], ["Tzvi and/or Rachel", "צבי ו/או רחל"]],
                ] as B[][]).map((r) => r.map((c) => x(c)))} />
                <Table columns={[x(["What the trees show", "מה מראים העצים"]), x(["Level", "רמה"]), x(["Note", "הערה"])]} rows={([
                  [["A daughter of Tzvi and Rachel with the married name Sanderowitz or Sandrowitz (née Goldblum)", "בת של צבי ורחל בשם הנישואין Sanderowitz או Sandrowitz (לבית גולדבלום)"], ["possible", ["Unverified", "לא מאומת"]], ["The trees do not say which daughter, and this page does not guess.", "העצים אינם אומרים איזו בת, והדף הזה אינו מנחש."]],
                  [["Dov 'Bolek' Goldblum as Tzvi's brother", "דב 'בולק' גולדבלום כאחיו של צבי"], ["probable", ["Agrees with a record", "תואם רישום"]], ["Matches the Page of Testimony Tzvi filed.", "תואם את דף העד שמילא צבי."]],
                  [["David Guterman as Rachel's brother", "דוד גוטרמן כאחיה של רחל"], ["probable", ["Agrees with a record", "תואם רישום"]], ["Matches David (17) on Kalman's page.", "תואם את דוד (17) בדף של קלמן."]],
                  [["Abram Moszek Guterman as Rachel's brother", "Abram Moszek Guterman כאחיה של רחל"], ["possible", ["New, unverified", "חדש, לא מאומת"]], ["Not on any page found so far.", "אינו מופיע באף דף שנמצא עד כה."]],
                  [["Kalman Guterman, died 1943, with a child Rachel Goldblum née Guterman and a sibling Liba Inowroclawski née Guterman", "קלמן גוטרמן, נפטר ב־1943, עם ילדה רחל גולדבלום לבית גוטרמן ואחות/אח ליבה Inowroclawski לבית גוטרמן"], ["possible", ["New, unverified", "חדש, לא מאומת"]], ["His page gives 1941 and birth 1887; see where the sources differ.", "בדף שלו כתוב 1941 והלידה 1887; ראו היכן המקורות חלוקים."]],
                ] as [B, [string, B], B][]).map((r) => [x(r[0]), <Badge he={he} ev={r[1][0] as Ev} label={x(r[1][1])} />, x(r[2])])} />
                <Text>{x(["Not found: a record of Bela's birth in Goslar on MyHeritage's free search.", "לא נמצא: רישום של לידת בלה בגוסלר בחיפוש החינמי של MyHeritage."])}</Text>
              </Section>
            </Fragment>
          ) : null}
          {so === "docs" ? (
            <Fragment>
              <Section id="letter-and-list" heading={x(["The 1940 letter and the 1943 list", "המכתב מ־1940 והרשימה מ־1943"])} caption={x(["Scan and translation sit side by side on a wide screen. On a phone, switch between Scan and Translation.", "במסך רחב הסריקה והתרגום זה לצד זה. בטלפון עוברים בין סריקה לתרגום."])}>
                <div id="translation-spread">
                  <DocumentSpread he={he} docs={spreadDocs} activeId={folio} onSelect={setFolio} onZoom={openDoc} translation={spreadTranslation} mobilePane={spreadPane} onPane={setSpreadPane} />
                </div>
                <MapLinks he={he} places={PLACE_LINKS.sosnowiec} />
              </Section>
              <Section id="about-copies" heading={x(["About these copies", "על העותקים"])}>
                <BulletList items={([
                  ["30 image files are in the archive. Four of them repeat a scan already shown under another Yad Vashem record number (16953503 is the same scan as 987794; 8914435 is the same scan as 14887324; 8770613 and 8770614 are the same scan as 490411). Each of those scans appears once, and its caption names the other numbers. Every other file is shown, including the Buchenwald mail-control card and work card and the further pages of the Goslar lists, which an earlier page left out for lack of room.", "בארכיון 30 קובצי תמונה. ארבעה מהם חוזרים על סריקה שכבר מוצגת תחת מספר רישום אחר ביד ושם (16953503 היא אותה סריקה כמו 987794; 8914435 היא אותה סריקה כמו 14887324; 8770613 ו־8770614 הן אותה סריקה כמו 490411). כל סריקה כזו מופיעה פעם אחת, והכיתוב מציין את המספרים האחרים. כל שאר הקבצים מוצגים, כולל כרטיס פיקוח הדואר וכרטיס העבודה מבוכנוולד והעמודים הנוספים של רשימות גוסלר, שהדף הקודם השמיט מחוסר מקום."],
                  ["Street addresses and phone numbers written on the Pages of Testimony are covered with a gray box on these copies; the town is left visible. The full scans are on Yad Vashem.", "כתובות רחוב ומספרי טלפון שנכתבו בדפי העד מכוסים בעותקים אלה במלבן אפור; שם העיר נשאר גלוי. הסריקות המלאות נמצאות ביד ושם."],
                  ["Captions copy the writing as it appears. Where a word cannot be read, the caption says so rather than guessing.", "הכיתובים מעתיקים את הכתוב כפי שהוא. כשמילה אינה קריאה, הכיתוב אומר זאת במקום לנחש."],
                  ["None of these records carries a photograph. The portrait on Tzvi's page is a still from his 2006 video testimony. Family photographs, when the family adds them, appear in Family photos on the home page.", "באף אחד מהרישומים האלה אין תצלום. הדיוקן בדף של צבי הוא תמונת סטילס מעדות הווידאו שלו מ־2006. תצלומי משפחה, כשהמשפחה מוסיפה אותם, מופיעים בסעיף תמונות המשפחה בעמוד הבית."],
                  ["Yad Vashem record 13334233, cited here as Tzvi's survivor registration, shows a page from a printed list of Auschwitz prisoners as its scan.", "רישום 13334233 ביד ושם, המצוטט כאן כרישום הניצולים של צבי, מציג כסריקה עמוד מתוך רשימה מודפסת של אסירי אושוויץ."],
                ] as B[]).map((b) => x(b))} />
              </Section>
            </Fragment>
          ) : null}
          {so === "differ" ? (
            <Section id="sources-differ" heading={x(["Where the sources differ", "היכן המקורות חלוקים"])} caption={x(["Noted, not resolved. The memoir is a recollection from 1988 and the pages were short forms, so differences are expected.", "מצוין, לא מוכרע. הזיכרונות נכתבו מהזיכרון ב־1988 והדפים הם טפסים קצרים, ולכן הבדלים צפויים."])}>
              <div dir={dir} style={{ display: "grid", gap: 10 }}>
                {DIFFS.map((d) => (
                  <div key={d[0][0]} style={{ border: `1px solid ${t.border.default}`, borderRadius: 12, padding: "12px 14px" }}>
                    <div style={{ ...t.font.body1, fontWeight: 600, color: t.text.primary }}>{x(d[0])}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8, marginTop: 8 }}>
                      <div style={{ borderInlineStart: `3px solid ${C.confirmed}`, paddingInlineStart: 10, ...t.font.body2, color: t.text.primary }}>{x(d[1])}</div>
                      <div style={{ borderInlineStart: `3px solid ${C.memoir}`, paddingInlineStart: 10, ...t.font.body2, color: t.text.primary }}>{x(d[2])}</div>
                    </div>
                    {d[3][0] ? <div style={{ ...t.font.caption, color: t.text.secondary, marginTop: 8 }}>{x(d[3])}</div> : null}
                  </div>
                ))}
              </div>
            </Section>
          ) : null}
          {so === "todo" ? (
            <Fragment>
              <Section id="records-to-open" heading={x(["Records still to open", "רישומים שעוד יש לפתוח"])} caption={x(["Status as of 5 Dec 2026.", "המצב נכון ל־5 בדצמבר 2026."])}>
                <Checklist items={TODO.map((i) => ({ text: x(i.tx), done: i.done, meta: i.m ? x(i.m) : undefined }))} />
              </Section>
              <Section id="blocked-sites" heading={x(["Sites that block automated reading", "אתרים שחוסמים קריאה אוטומטית"])}>
                <Table columns={[x(["Site", "אתר"]), x(["What happens", "מה קורה"]), x(["Way forward", "הדרך קדימה"])]} rows={([
                  [["Yad Vashem", "יד ושם"], ["Pages are built in the browser and block fetches", "הדפים נבנים בדפדפן וחוסמים שליפה"], ["Read in a browser session, as done so far", "קריאה בדפדפן, כפי שנעשה עד כה"]],
                  [["Arolsen Archives", "ארכיון ארולסן"], ["The search does not answer automated requests", "החיפוש אינו עונה לבקשות אוטומטיות"], ["Search in a browser", "חיפוש בדפדפן"]],
                  [["USHMM person pages", "דפי האנשים ב־USHMM"], ["The person search refuses automated requests; list pages work", "חיפוש האנשים דוחה בקשות אוטומטיות; דפי הרשימות עובדים"], ["Open the person pages in a browser", "פתיחת דפי האנשים בדפדפן"]],
                  [["JewishGen databases and Virtual Shtetl", "מאגרי JewishGen ווירטואל שטטל"], ["Behind a bot check; result pages cannot be linked", "מאחורי בדיקת בוטים; אי אפשר לקשר לדפי התוצאות"], ["Searched while signed in on 5 Dec 2026; entries are cited by database and page", "נבדק בחשבון מחובר ב־5 בדצמבר 2026; הרישומים מצוטטים לפי מאגר ועמוד"]],
                  [["JRI-Poland", "JRI-Poland"], ["Search needs a login; result pages cannot be linked", "החיפוש דורש התחברות; אי אפשר לקשר לדפי התוצאות"], ["Searched while signed in on 5 Dec 2026; entries are cited by index and akta number", "נבדק בחשבון מחובר ב־5 בדצמבר 2026; הרישומים מצוטטים לפי אינדקס ומספר אקט"]],
                  [["MyHeritage and FamilySearch", "MyHeritage ו־FamilySearch"], ["Block automated fetches", "חוסמים שליפה אוטומטית"], ["An account, when Gidon is ready to create one", "חשבון, כשגדעון יהיה מוכן לפתוח אחד"]],
                ] as [B, B, B][]).map(([a, b, c]) => [x(a), x(b), x(c)])} />
              </Section>
              <Section id="family-questions" heading={x(["Open questions for the family", "שאלות פתוחות למשפחה"])}>
                <NumberedList items={QUESTIONS.map((q) => x(q))} />
                <Callout lead={x(["Next steps", "הצעדים הבאים"])}>{x(["The quickest wins are ordering the scan of akta 106 (which would name Aron Eliiasz's parents), reading the 1946 Monitor Polski notice, the Arolsen searches and the unopened Yad Vashem pages. Yad Vashem's transcript of Tzvi's video testimony has now been read against the page; a listener is still needed for when he reached Birkenau. Last updated 6 Dec 2026 (Asia/Jerusalem).", "הצעדים המהירים ביותר: הזמנת סריקה של אקט 106 (שתגלה את שמות הוריו של Aron Eliiasz), קריאת ההודעה ב־Monitor Polski מ־1946, החיפושים בארולסן ודפי יד ושם שטרם נפתחו. תמלול יד ושם של עדות הווידאו של צבי נקרא כעת מול הדף; עדיין דרוש מאזין למועד הגעתו לבירקנאו. עודכן לאחרונה: 6 בדצמבר 2026 (שעון ישראל)."])}</Callout>
              </Section>
            </Fragment>
          ) : null}
          {so === "versions" ? (
            <Section id="versions" heading={x(["Versions", "גרסאות"])} caption={x(["What changed in each version of this site, newest first. Each version number is the number of its pull request.", "מה השתנה בכל גרסה של האתר, מהחדשה לישנה. מספר כל גרסה הוא מספר בקשת המיזוג שלה."])}>
              <div dir={dir} style={{ display: "grid", gap: 12 }}>
                {VERSIONS.map((v) => (
                  <div key={v.v} id={v.v} className="static-card" style={{ border: `1px solid ${t.border.default}`, borderInlineStart: `5px solid ${v.v === SITE_VERSION ? C.confirmed : C.pending}`, borderRadius: 12, padding: "12px 14px" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "baseline" }}>
                      <span style={{ ...t.font.body1, fontWeight: 600, color: t.text.primary }}>{v.v}</span>
                      <span style={{ ...t.font.caption, color: t.text.secondary }}>{x(v.date)}</span>
                      {v.v === SITE_VERSION ? <Badge he={he} ev="confirmed" label={x(["Current", "נוכחית"])} /> : null}
                    </div>
                    <div style={{ ...t.font.body2, fontWeight: 600, color: t.text.primary, marginTop: 4 }}>{x(v.title)}</div>
                    {ul(v.items)}
                    <div style={{ ...t.font.caption, color: t.text.tertiary, marginTop: 6 }}><a href={"https://github.com/gidonstudinski/goldblum-family/pull/" + v.pr} target="_blank" rel="noreferrer" style={{ color: t.text.accent }}>{x(["Pull request #", "בקשת המיזוג מס' "]) + v.pr}</a></div>
                  </div>
                ))}
              </div>
            </Section>
          ) : null}
        </Fragment>
      ) : null}
    </Page>
    </LangContext.Provider>
  );
}
