import type { EphemerisResult } from "./types";
import type { BirthProfile, CachedDobEntry, ViewMode } from "../store/useAstroStore";
import { VARGA_DEFINITIONS, type VargaId } from "./shodashavarga";

export type SearchItemKind =
  | "page"
  | "section"
  | "varga"
  | "planet"
  | "upagraha"
  | "saved"
  | "action";

export type SearchFilterCategory =
  | "All"
  | "Pages"
  | "Sections"
  | "Vargas"
  | "Chart"
  | "Saved"
  | "Actions";

export type SearchActionId = "life-report" | "settings" | "live-now" | "voice-wake";

export interface NavModuleItem {
  mode: ViewMode;
  label: string;
  desc: string;
  badge?: string;
}

export interface NavModuleGroup {
  category: string;
  items: NavModuleItem[];
}

export const NAV_MODULE_GROUPS: NavModuleGroup[] = [
  {
    category: "Charts & Divisionals",
    items: [
      {
        mode: "kundli-north",
        label: "Traditional Kundli Chart",
        desc: "North/South Indian charts with Jaimini Chara Karakas (AK to DK), Dasha drill-down & Ashtakavarga",
        badge: "Core",
      },
      {
        mode: "shodashavarga",
        label: "16 Vargas (Shodashavarga)",
        desc: "Complete Parashari 16 divisional charts with interactive inspect",
        badge: "D1–D60",
      },
      {
        mode: "dual",
        label: "Dual 3D + Kundli Split View",
        desc: "Side-by-side interactive 3D SkyDome and Kundli chart",
      },
      {
        mode: "jaimini",
        label: "Jaimini Astrology Suite",
        desc: "7 Chara Karakas, 12 Arudha Padas (AL/UL), Karakamsha & Chara Dasha",
        badge: "Jaimini",
      },
      {
        mode: "matchmaking",
        label: "Kundli Milan (36 Gunas)",
        desc: "Ashtakoota compatibility, Nadi/Bhakoot cancellation & Manglik check",
        badge: "36 Gunas",
      },
      {
        mode: "adhana",
        label: "Adhana Kundali (Conception Chart)",
        desc: "Epoch conception chart, 10-month foetal development timeline, & Garbha Raksha shield",
        badge: "Epoch",
      },
    ],
  },
  {
    category: "Predictive Timing & Transits",
    items: [
      {
        mode: "dasha",
        label: "Vimshottari Dasha (120 Yrs • 6 Levels)",
        desc: "Complete 6-level hierarchy: Mahadasha, Antardasha, Pratyantardasha, Sookshma, Prana & Deha Dasha",
        badge: "6-Level",
      },
      {
        mode: "gochar",
        label: "Planetary Transits & Sade Sati",
        desc: "Live transits over Natal Moon & Lagna, 5-phase Sade Sati & Dual Transit Chart",
        badge: "Live",
      },
      {
        mode: "prashna",
        label: "Tajik Prashna (Horary)",
        desc: "16 Tajika Yogas (Ithasala/Ishrafa), query orbs & instant yes/no verdict",
        badge: "Tajika",
      },
    ],
  },
  {
    category: "Classical Strengths & Analysis",
    items: [
      {
        mode: "shadbala",
        label: "Parashari Shadbala (6-Fold)",
        desc: "Sthan, Dig, Kaal, Cheshta, Naisargika, Drik & Ishta/Kashta Phala",
        badge: "BPHS",
      },
      {
        mode: "bhavabala",
        label: "Bhava Bala (12 House Strengths)",
        desc: "House Lords, Dig, Drishti, Kendra required Rupas & 47 classical research decks",
      },
      {
        mode: "ashtakavarga",
        label: "Ashtakavarga Matrix Suite",
        desc: "Sarvashtakavarga 337 bindus, 7 Bhinnashtakavarga score matrices, BVB secrets & V.P. Goel",
      },
      {
        mode: "vastu",
        label: "Classical Vāstu Studio",
        desc: "81-Grid Purusha Mandala, 45 Deities, Ayadi Shadvarga & SAV Dhana-Disha",
        badge: "Vāstu 81",
      },
    ],
  },
  {
    category: "Panchanga, Calendar & Muhurta",
    items: [
      {
        mode: "muhurta",
        label: "Auspicious Muhurta Finder",
        desc: "Abhijit, Brahma, Amrit Kaal, Rahu Kaal, & Event Muhurta Suitability",
        badge: "Muhurta",
      },
      {
        mode: "choghadiya",
        label: "Real-Time Choghadiya & Horas",
        desc: "Live Day & Night Choghadiyas, countdown timer, and 24 Planetary Horas",
        badge: "Live",
      },
      {
        mode: "tithi-calendar",
        label: "Vedic Tithi Calendar",
        desc: "Daily Sunrise Tithi, Moon phases & 50+ festival Shubh Muhurtas",
        badge: "New",
      },
      {
        mode: "tithi-birthday",
        label: "Vedic Tithi Birthday",
        desc: "Tithi Pravesha exact recurrence and prescribed birthday rituals",
      },
      {
        mode: "numerology",
        label: "Vedic & Chaldean Numerology",
        desc: "Mulank, Bhagyank, Name Number, Lunar Astro Name Energy & Lo Shu 3x3 Grid",
      },
    ],
  },
  {
    category: "Observatory & Ephemeris",
    items: [
      {
        mode: "3d",
        label: "3D Celestial WebGL Dome",
        desc: "Real-time 3D planetary orbits, Nakshatras & sky coordinates",
      },
      {
        mode: "table",
        label: "Complete Ephemeris Table",
        desc: "Sidereal degrees, Nakshatras, Padas, Speed & Retrograde status",
      },
      {
        mode: "reviews",
        label: "Client Reviews & Feedback",
        desc: "Community feedback, consultation reviews & feature suggestions stored in DB",
        badge: "DB",
      },
    ],
  },
];

export interface GlobalSearchItem {
  id: string;
  title: string;
  desc: string;
  kind: SearchItemKind;
  breadcrumb: string;
  badge?: string;
  keywords: string;
  viewMode?: ViewMode;
  tab?: string;
  subTab?: string;
  vargaId?: string;
  entityId?: string;
  profileId?: string;
  cachedDobId?: string;
  actionId?: SearchActionId;
}

export interface ScoredSearchResult extends GlobalSearchItem {
  score: number;
}

const KIND_TO_FILTER: Record<SearchItemKind, SearchFilterCategory> = {
  page: "Pages",
  section: "Sections",
  varga: "Vargas",
  planet: "Chart",
  upagraha: "Chart",
  saved: "Saved",
  action: "Actions",
};

const PLANET_ALIASES: Record<string, string> = {
  Sun: "surya ravi solar father soul atma",
  Moon: "chandra soma lunar mother mind manas",
  Mars: "mangala kuja mangal bhauma energy sibling courage",
  Mercury: "budha budh intellect speech commerce",
  Jupiter: "guru brihaspati wisdom wealth children dharma",
  Venus: "shukra marriage spouse luxury art",
  Saturn: "shani sani karma delay longevity sade sati",
  Rahu: "north node eclipse foreign shadow",
  Ketu: "south node moksha spiritual detachment",
  Uranus: "arun outer modern planet",
  Neptune: "varun outer modern planet",
  Pluto: "yam outer modern planet",
};

const BHAVA_BALA_DECKS: {
  id: string;
  title: string;
  group: string;
  keywords: string;
}[] = [
  { id: "bars", title: "Potency Bars", group: "Foundations & BPHS", keywords: "bhava strength bar chart rupas" },
  { id: "stacked", title: "Component Breakdown", group: "Foundations & BPHS", keywords: "bhavadhipati dig drishti virupas stacked" },
  { id: "table", title: "Detailed Bhava Bala Table", group: "Foundations & BPHS", keywords: "12 houses matrix rupas virupas" },
  { id: "judgement", title: "Raman 12 Bhavas Judgement", group: "Foundations & BPHS", keywords: "bv raman house analysis tripartite" },
  { id: "bphs", title: "BPHS Core Principles", group: "Foundations & BPHS", keywords: "brihat parashara hora shastra foundational" },
  { id: "bphskarmic", title: "BPHS Karmic Curses & Shantis (Ch. 83, 85-96)", group: "Foundations & BPHS", keywords: "curse shrapa remedy shanti pitri matru" },
  { id: "jataka", title: "Brihat Jataka (Varahamihira)", group: "Foundations & BPHS", keywords: "classical sanskrit varahamihira" },
  { id: "samhita", title: "Brihat Samhita (Varahamihira)", group: "Foundations & BPHS", keywords: "varahamihira omens classical" },
  { id: "bhrigu", title: "Bhrigu Nadi & BSP", group: "Nadi & Stellar", keywords: "bhrigu saral paddhati progression transit" },
  { id: "keralam", title: "Deva Keralam 150 Nadi Amshas", group: "Nadi & Stellar", keywords: "chandra kala nadi nadi amsha triggers" },
  { id: "suka", title: "Suka Nadi (Shukacharya)", group: "Nadi & Stellar", keywords: "shuka nadi palm leaf" },
  { id: "kcil", title: "Cuspal Interlinks (KCIL S.P. Khullar)", group: "Nadi & Stellar", keywords: "khullar sublord kp stellar cusps" },
  { id: "nadimaster", title: "Nadi Master Suite (Meena, Tattvam, Padma)", group: "Nadi & Stellar", keywords: "meena nadi tattvam padma stellar" },
  { id: "alankara", title: "Jataka Alankara (1613 CE)", group: "Sanskrit Classics", keywords: "ganesha daivajna classical yoga" },
  { id: "nirnay", title: "Dr. B.V. Raman Jatak Nirnay", group: "Sanskrit Classics", keywords: "bv raman decision synthesis" },
  { id: "parijata", title: "Jataka Parijata (Vaidyanatha)", group: "Sanskrit Classics", keywords: "vaidyanatha dikshita classical" },
  { id: "saravali", title: "Saravali (Kalyana Varma)", group: "Sanskrit Classics", keywords: "kalyana varma classical" },
  { id: "phaladeepika", title: "Phaladeepika (Mantreswara)", group: "Sanskrit Classics", keywords: "mantreswara vedha gochara classical" },
  { id: "chintamani", title: "Sarvartha Chintamani", group: "Sanskrit Classics", keywords: "venkatesha sharma classical" },
  { id: "sanketanidhi", title: "Sanketanidhi (9 Sanketas)", group: "Sanskrit Classics", keywords: "ramadayalu classical" },
  { id: "samhitaskandha", title: "Samhita Skandha (Mundane)", group: "Sanskrit Classics", keywords: "mundane world astrology" },
  { id: "strijataka", title: "Stri Jataka (Female Horoscopy)", group: "Sanskrit Classics", keywords: "female marriage relationship affairs elopement yogini" },
  { id: "satyajataka", title: "Satya Jataka (Dhruva Nadi)", group: "Sanskrit Classics", keywords: "satyacharya dhruva nadi" },
  { id: "uttarakalamrita", title: "Uttara Kalamrita (Kalidasa)", group: "Sanskrit Classics", keywords: "kalidasa special karakas" },
  { id: "chandrika", title: "Jataka Chandrika (Laghu Parashari)", group: "Sanskrit Classics", keywords: "laghu parashari yogakaraka maraka" },
  { id: "ratnakara", title: "Bhavartha Ratnakara (Ramanujacharya)", group: "Sanskrit Classics", keywords: "ramanujacharya lagna specific" },
  { id: "raman300", title: "Raman 300 Yogas & Lal Kitab", group: "Sanskrit Classics", keywords: "three hundred important combinations lal kitab remedies" },
  { id: "jaimini", title: "Jaimini Upadesha Sutras", group: "Divisional & Jaimini", keywords: "sutras karaka pada" },
  { id: "crux", title: "Crux of Vedic Astrology (Sanjay Rath)", group: "Divisional & Jaimini", keywords: "sanjay rath arudha argala mantra" },
  { id: "shashtiamshabcp", title: "D-60 Deities & BCP Wheel", group: "Divisional & Jaimini", keywords: "bhrigu chakra paddhati d60 past life karma" },
  { id: "dtp", title: "Double Transit & PAC-DARES", group: "Transits & Dashas", keywords: "kn rao saturn jupiter double transit pac dares" },
  { id: "dashas", title: "Vimshottari & Conditional Dashas", group: "Transits & Dashas", keywords: "multi dasha yogini 36 year mangala pingala dhanya bhramari bhadrika ulka siddha sankata" },
  { id: "predictions", title: "Vedic Event Forecasting", group: "Transits & Dashas", keywords: "forecast timing milestones" },
  { id: "kotachakra", title: "Kota Chakra & Transits", group: "Transits & Dashas", keywords: "fortress chakra health crisis transit" },
  { id: "patelashtakavarga", title: "Patel Ashtakavarga & Kakshyas", group: "Transits & Dashas", keywords: "cs patel shodhana shodhya pinda kakshya" },
  { id: "prasnamarga", title: "Prasna Marga & Arudha", group: "Prasna & Remedies", keywords: "horary kerala prashna" },
  { id: "chappanna", title: "Chappanna Prasna (56 Questions)", group: "Prasna & Remedies", keywords: "56 questions horary" },
  { id: "prasnatantra", title: "Prasna Tantra & Sahams", group: "Prasna & Remedies", keywords: "neelakantha tajik saham vivah punya" },
  { id: "patanjaliyoga", title: "Patanjali Yoga & Chakras", group: "Prasna & Remedies", keywords: "kundalini chakra meditation spiritual" },
  { id: "gayatri", title: "Gayatri Jyotish & 5 Koshas", group: "Prasna & Remedies", keywords: "pancha kosha spiritual mantle" },
  { id: "bhrigusamhita", title: "Bhrigu Samhita (Karmic Debts)", group: "Prasna & Remedies", keywords: "rin karma debt remedies" },
  { id: "sugam", title: "Sugam Everyday Remedies", group: "Prasna & Remedies", keywords: "simple daily remedies upay" },
  { id: "benchmarks", title: "Benchmark Titan Horoscopes", group: "Titans & Research", keywords: "famous charts case studies validation" },
  { id: "marriage", title: "Timing of Marriage (K.N. Rao)", group: "Titans & Research", keywords: "wedding spouse vivah timing" },
  { id: "education", title: "Education & Career Streams", group: "Titans & Research", keywords: "job business profession degree stream d10 d24" },
  { id: "karma", title: "Karma & Rebirth (K.N. Rao)", group: "Titans & Research", keywords: "past life reincarnation destiny" },
  { id: "techniques", title: "K.N. Rao Research Techniques", group: "Titans & Research", keywords: "bvb research methodology" },
];

const DASHA_VIEW_TABS: { id: string; title: string; keywords: string }[] = [
  { id: "vimshottari", title: "Vimshottari Dasha Timeline (120 Years BPHS)", keywords: "mahadasha antardasha pratyantardasha sookshma prana deha 6 level" },
  { id: "annual_progression", title: "Annual House & Paka Lagna", keywords: "varsha chakra bhagyodaya age progression annual" },
  { id: "medhaj_gochara", title: "Classical Gochara & Transits", keywords: "medhaj transit principle" },
  { id: "medhaj_activation", title: "Planetary Activations & Sambandhas", keywords: "maturation age activation relationship" },
  { id: "medhaj_arudha", title: "Arudha Lagna & Jyotirlinga", keywords: "12 jyotirlinga shiva arudha" },
  { id: "medhaj_baadhak", title: "Baadhaka & Obstruction Dynamics", keywords: "badhaka badhakesh obstruction rahu ketu" },
  { id: "medhaj_indu", title: "Indu Lagna Wealth Shastra", keywords: "dhana yoga riches wealth money" },
  { id: "medhaj_mks", title: "MKS & Past Life Roots", keywords: "marana karaka sthana past life" },
  { id: "medhaj_nodal", title: "Nodal Destiny & Rohini Bhedana", keywords: "rahu ketu transit rohini" },
  { id: "agni_lineage", title: "Agni Transits, Divine Lineage & Temperament", keywords: "fire element kula devata temperament" },
  { id: "bhagya_secret_code", title: "Bhagya Bindu & Secret Code", keywords: "fortune point secret planetary code" },
  { id: "natal_panchanga_deep", title: "Panchanga Blueprint & Dagdha Yoga", keywords: "tithi vara nakshatra yoga karana dagdha rashi burnt sign" },
  { id: "lifestyle_remedies", title: "Lifestyle Remedies (40-Day Rule)", keywords: "upay behavioral habit remedy" },
  { id: "makara_kurma", title: "Makara & Kurma Avatara", keywords: "capricorn saturn kurma shadow" },
  { id: "kumbha_aquarius", title: "Kumbha & Bhrigu Bindu", keywords: "aquarius rahu kavacha bhrigu bindu" },
  { id: "meena_kalapurusha", title: "Meena & Kalapurusha Script", keywords: "pisces kalapurusha drishti secret" },
  { id: "uchha_neecha", title: "Uchha, Neecha & Transit Dynamics", keywords: "exalted debilitated andha bindu blind spot" },
  { id: "rishi_drekkana", title: "Three Rishis & Sacred Lineage", keywords: "tri rishi drekkana kuladevata narada agastya durvasa" },
];

function buildStaticSearchCatalog(): GlobalSearchItem[] {
  const items: GlobalSearchItem[] = [];

  // 1. Core Pages / Modules
  for (const group of NAV_MODULE_GROUPS) {
    for (const mod of group.items) {
      items.push({
        id: `page:${mod.mode}`,
        title: mod.label,
        desc: mod.desc,
        kind: "page",
        breadcrumb: group.category,
        badge: mod.badge,
        keywords: `${mod.mode} ${group.category}`,
        viewMode: mod.mode,
      });
    }
  }

  // 2. Direct Yogini Dasha & Multi-Dasha Sub-Tab Deep Links
  items.push(
    {
      id: "yogini:active",
      title: "Yogini Dasha (Active 36-Year Cycle)",
      desc: "Live running Yogini Mahadasha & Antardasha with Mangala through Sankata interpretation",
      kind: "section",
      breadcrumb: "Bhava Bala › Transits & Dashas › Yogini Dasha",
      badge: "36-Yr",
      keywords: "yogini dasha 36 year mangala pingala dhanya bhramari bhadrika ulka siddha sankata active tantric adawal",
      viewMode: "bhavabala",
      tab: "dashas",
      subTab: "active",
    },
    {
      id: "yogini:timeline",
      title: "Yogini Dasha Timeline (MD & AD)",
      desc: "Full 108-year Yogini timeline with expandable Antardashas and exact opening balance slicing",
      kind: "section",
      breadcrumb: "Bhava Bala › Transits & Dashas › Yogini Timeline",
      badge: "Timeline",
      keywords: "yogini dasha timeline antardasha sub period schedule dates balance",
      viewMode: "bhavabala",
      tab: "dashas",
      subTab: "timeline",
    },
    {
      id: "yogini:conditional",
      title: "Conditional Dashas Eligibility (BPHS)",
      desc: "Classical Parashari conditional dasha eligibility evaluation for the active chart",
      kind: "section",
      breadcrumb: "Bhava Bala › Transits & Dashas › Conditional Dashas",
      badge: "BPHS",
      keywords: "conditional dasha ashtottari shodasottari dwadasottari pancha shodasa",
      viewMode: "bhavabala",
      tab: "dashas",
      subTab: "conditional",
    },
    {
      id: "yogini:triangulation",
      title: "Vimshottari vs Yogini Triangulation",
      desc: "Multi-clock lord convergence score comparing Vimshottari (120y) and Yogini (36y)",
      kind: "section",
      breadcrumb: "Bhava Bala › Transits & Dashas › Triangulation",
      badge: "Sync",
      keywords: "triangulation vimshottari yogini concurrence harmony",
      viewMode: "bhavabala",
      tab: "dashas",
      subTab: "triangulation",
    }
  );

  // 3. All 47 Bhava Bala Decks
  for (const deck of BHAVA_BALA_DECKS) {
    items.push({
      id: `bhavabala:${deck.id}`,
      title: deck.title,
      desc: `Open inside Bhava Bala › ${deck.group}`,
      kind: "section",
      breadcrumb: `Bhava Bala › ${deck.group}`,
      badge: "Deck",
      keywords: `${deck.id} ${deck.group} ${deck.keywords}`,
      viewMode: "bhavabala",
      tab: deck.id,
    });
  }

  // 4. All 18 Dasha View Tabs
  for (const dt of DASHA_VIEW_TABS) {
    items.push({
      id: `dasha:${dt.id}`,
      title: dt.title,
      desc: "Open directly inside Vimshottari & Predictive Dasha Workspace",
      kind: "section",
      breadcrumb: "Dasha Workspace",
      badge: "Tab",
      keywords: `${dt.id} ${dt.keywords}`,
      viewMode: "dasha",
      tab: dt.id,
    });
  }

  // 5. All 16 Shodashavarga Charts + RTN
  (Object.keys(VARGA_DEFINITIONS) as VargaId[]).forEach((vId) => {
    const meta = VARGA_DEFINITIONS[vId];
    items.push({
      id: `varga:${vId}`,
      title: `${meta.id} — ${meta.name}`,
      desc: meta.significance,
      kind: "varga",
      breadcrumb: `16 Vargas › ${meta.category}`,
      badge: meta.id,
      keywords: `${meta.id.toLowerCase()} d-${meta.divisionNumber} ${meta.sanskritName} ${meta.name} ${meta.significance} ${meta.deityGroup} divisional varga`,
      viewMode: "shodashavarga",
      vargaId: meta.id,
    });
  });
  items.push({
    id: "varga:RTN",
    title: "RTN — Rashi Tulya Navamsha",
    desc: "Cross-varga overlay of D9 planets projected onto D1 Lagna signs with 64th Navamsha",
    kind: "varga",
    breadcrumb: "16 Vargas › Cross-Varga",
    badge: "RTN",
    keywords: "rtn rashi tulya navamsha 64th navamsha d1 d9 overlay",
    viewMode: "shodashavarga",
    vargaId: "RTN",
  });
  items.push({
    id: "varga:KL",
    title: "KL — Karakamsha Lagna",
    desc: "Atmakaraka D9 Navamsha sign as House 1 with D1 projection / D9 Swamsha toggle, Ishta & Dharma Devata",
    kind: "varga",
    breadcrumb: "16 Vargas › Cross-Varga",
    badge: "KL",
    keywords: "kl karakamsha karkamsha lagna swamsha atmakaraka ishta devata dharma devata jaimini d9",
    viewMode: "shodashavarga",
    vargaId: "KL",
  });
  items.push({
    id: "varga:BC",
    title: "BC — Bhava Chalit (Sripati)",
    desc: "True Sripati (Porphyry) & Equal-Midpoint house cusps, Bhava Madhyas/Sandhis & D1-to-Chalit planet shifts",
    kind: "varga",
    breadcrumb: "16 Vargas › Cross-Varga",
    badge: "BC",
    keywords: "bc bhava chalit chalita sripati porphyry cusp sandhi madhya house shift unequal",
    viewMode: "shodashavarga",
    vargaId: "BC",
  });

  // 6. Ashtakavarga Hub Tabs & Diagnostic Sub-Tabs
  const avEntries: { tab: string; subTab?: string; title: string; desc: string; keywords: string }[] = [
    { tab: "matrix", title: "SAV & BAV Matrix (337 Bindus)", desc: "Sarvashtakavarga & Bhinnashtakavarga charts, sign/house grid & bindu totals", keywords: "sav bav sarvashtakavarga bhinnashtakavarga 337 bindu ashtakvarga" },
    { tab: "diagnostics", subTab: "dadwal", title: "Core BVB Ashtakavarga Diagnostics (Dadwal)", desc: "Kendra+Trikona balance, 0-bindu Shunya alerts & Lagna resilience", keywords: "dadwal bvb shunya zero bindu kendra trikona" },
    { tab: "diagnostics", subTab: "khandas", title: "4 Khandas & 7 SAV Pairings (Kaushik)", desc: "Manoj Kaushik Ashtakavarga secrets, 4 character quadrants & house pairings", keywords: "kaushik khanda pairing secret ashtakavarga" },
    { tab: "diagnostics", subTab: "prastara", title: "Planetary Prastara Secrets", desc: "Prastara charts, Sun/Moon/Mars/Jupiter/Mercury secrets & Moon Kakshya timeline", keywords: "prastara ashtakavarga kakshya mood timeline" },
    { tab: "diagnostics", subTab: "threeStages", title: "Three Stages of Life & Ideal Houses (V.P. Goel)", desc: "H1–4, H5–8, H9–12 life stages compared against classical 337 ideal bindus", keywords: "vp goel three stages ideal bindu life stages" },
    { tab: "timing", title: "Ashtakavarga Dasha, Transit & Kakshya", desc: "Rotated BAV dasha, Sade Sati Moon BAV, annual Jupiter & live/marriage Kakshya", keywords: "kakshya sade sati moon bav vivaha muhurta transit dasha" },
    { tab: "vargas", title: "Divisional Vargas Ashtakavarga (V.P. Goel)", desc: "SAV/BAV overlaid on D1–D60 divisional charts against personal D1 baseline", keywords: "vp goel d9 d10 d60 varga ashtakavarga" },
    { tab: "directions", title: "Ashtakavarga Directions & Plot Vastu", desc: "Rashi-fixed East/South/West/North bindu strength & plot purchase rankings", keywords: "vastu direction plot east south west north dik bala" },
  ];
  avEntries.forEach((e, i) => {
    items.push({
      id: `av:${i}:${e.tab}:${e.subTab ?? ""}`,
      title: e.title,
      desc: e.desc,
      kind: "section",
      breadcrumb: "Ashtakavarga Suite",
      badge: "AV",
      keywords: e.keywords,
      viewMode: "ashtakavarga",
      tab: e.tab,
      subTab: e.subTab,
    });
  });

  // 7. Jaimini View Tabs
  [
    { tab: "karakas", title: "7 Chara Karakas (AK to DK)", desc: "Atmakaraka, Amatyakaraka, Bhratrikaraka, Matrikaraka, Putrakaraka, Gnatikaraka & Darakaraka", keywords: "atmakaraka darakaraka ak dk amk jaimini" },
    { tab: "arudha", title: "12 Arudha Padas (AL & UL)", desc: "Arudha Lagna, Upapada Lagna and all A1–A12 perception houses", keywords: "arudha pada al ul upapada jaimini" },
    { tab: "karakamsha", title: "Karakamsha & Ishta Devata", desc: "Atmakaraka D9 sign, Swamsha, Ishta Devata & soul calling", keywords: "karakamsha swamsha ishta devata palana" },
    { tab: "charaDasha", title: "Jaimini Chara Dasha", desc: "Rashi-based sign dasha periods for event timing", keywords: "chara dasha sign dasha kn rao jaimini" },
    { tab: "rashiDrishti", title: "Jaimini Rashi Drishti", desc: "Sign aspects between movable, fixed, and dual rashis", keywords: "rashi drishti sign aspect chara sthira dual" },
    { tab: "argala", title: "Argala & Virodha Argala", desc: "Intervention and obstruction dynamics around Lagna, AL, UL, or any sign", keywords: "argala virodha intervention obstruction jaimini" },
  ].forEach((j) => {
    items.push({
      id: `jaimini:${j.tab}`,
      title: j.title,
      desc: j.desc,
      kind: "section",
      breadcrumb: "Jaimini Astrology Suite",
      badge: "Jaimini",
      keywords: j.keywords,
      viewMode: "jaimini",
      tab: j.tab,
    });
  });

  // 8. Vastu Studio Tabs
  [
    { tab: "mandala", title: "81-Pada Vastu Purusha Mandala", desc: "Interactive 9×9 grid with 45 Deities & 32 entrance gates", keywords: "vastu mandala 81 pada deity entrance door" },
    { tab: "ayadi", title: "Āyādi Shadvarga Dimension Tester", desc: "Room/plot length & breadth resonance calculation", keywords: "ayadi shadvarga dimension length breadth plot" },
    { tab: "ashtakavarga", title: "Vastu Ashtakavarga Directional Radar", desc: "Personal SAV Dik-Bala direction compatibility", keywords: "vastu direction sav radar" },
    { tab: "remedies", title: "Vastu Color & Metal Remedies", desc: "Non-demolition color, element & metal balancing", keywords: "vastu remedy color metal element" },
  ].forEach((v) => {
    items.push({
      id: `vastu:${v.tab}`,
      title: v.title,
      desc: v.desc,
      kind: "section",
      breadcrumb: "Classical Vāstu Studio",
      badge: "Vāstu",
      keywords: v.keywords,
      viewMode: "vastu",
      tab: v.tab,
    });
  });

  // 9. Muhurta, Choghadiya, Numerology, Tithi Birthday & Homepage Panel Tabs
  [
    { mode: "muhurta" as ViewMode, tab: "panchang", title: "Daily Vedic Panchanga (Muhurta View)", desc: "Sunrise-anchored Tithi, Vara, Nakshatra, Yoga & Karana guidance", breadcrumb: "Muhurta Finder", keywords: "panchang panchanga tithi vara yoga karana" },
    { mode: "muhurta" as ViewMode, tab: "nakshatra_activation", title: "27 Nakshatra Activation Timeline", desc: "Age-wise awakening years for all 27 Nakshatras", breadcrumb: "Muhurta Finder", keywords: "nakshatra activation awakening age" },
    { mode: "muhurta" as ViewMode, tab: "muhurta", title: "Auspicious & Inauspicious Muhurtas", desc: "Abhijit, Brahma, Amrit Kaal, Rahu Kaal, Yamaganda & Gulika Kaal", breadcrumb: "Muhurta Finder", keywords: "abhijit brahma amrit kaal rahu kaal yamaganda" },
    { mode: "muhurta" as ViewMode, tab: "events", title: "Event Suitability (Karya Siddhi)", desc: "Check Muhurta quality for marriage, travel, business, property & more", breadcrumb: "Muhurta Finder", keywords: "event marriage travel property business karya siddhi" },
    { mode: "muhurta" as ViewMode, tab: "chandrabala", title: "Chandra Bala (12 Rashis)", desc: "Moon strength lookup across all 12 zodiac signs", breadcrumb: "Muhurta Finder", keywords: "chandra bala tarabala moon strength" },
    { mode: "choghadiya" as ViewMode, tab: "day_choghadiya", title: "Day Choghadiya", desc: "Amrit, Shubh, Labh, Char, Rog, Kaal & Udveg daytime slots", breadcrumb: "Choghadiya & Horas", keywords: "choghadiya day amrit shubh labh rahu" },
    { mode: "choghadiya" as ViewMode, tab: "night_choghadiya", title: "Night Choghadiya", desc: "Sunset-to-sunrise Choghadiya intervals", breadcrumb: "Choghadiya & Horas", keywords: "choghadiya night sunset" },
    { mode: "choghadiya" as ViewMode, tab: "horas", title: "24 Planetary Horas", desc: "Live hourly planetary rulers from sunrise", breadcrumb: "Choghadiya & Horas", keywords: "hora planetary hour" },
    { mode: "numerology" as ViewMode, tab: "chaldean", title: "Chaldean Numerology & Lo Shu Grid", desc: "Mulank, Bhagyank, Namank & Chinese 3×3 Lo Shu Grid", breadcrumb: "Numerology Suite", keywords: "mulank bhagyank namank lo shu chaldean" },
    { mode: "numerology" as ViewMode, tab: "lunar_astro", title: "Lunar Astro Name Energy Decoder", desc: "Svara Jyotish phonetic analysis & birth chart congruence", breadcrumb: "Numerology Suite", keywords: "name analysis svara phonics lunar astro" },
    { mode: "tithi-birthday" as ViewMode, tab: "upcoming", title: "Upcoming Vedic Tithi Birthdays", desc: "Future Tithi Pravesha recurrence dates", breadcrumb: "Vedic Tithi Birthday", keywords: "tithi pravesha birthday upcoming" },
    { mode: "tithi-birthday" as ViewMode, tab: "past", title: "Past Vedic Tithi Birthdays", desc: "Historical Tithi Pravesha dates", breadcrumb: "Vedic Tithi Birthday", keywords: "tithi pravesha birthday past" },
    { mode: "kundli-north" as ViewMode, tab: "dasha", title: "Homepage Dasha Drill-Down List", desc: "Click-through MD → AD → PD → SD → PrD → DD list with back arrow", breadcrumb: "Homepage › Positions Panel", keywords: "dasha drilldown mahadasha antardasha back arrow" },
    { mode: "kundli-north" as ViewMode, tab: "planets", title: "Homepage Navagrahas & Planets Table", desc: "Planetary degrees, Rashi, Nakshatra, Pada, House & Compound Maitri", breadcrumb: "Homepage › Positions Panel", keywords: "planets table degrees maitri ishta kashta avastha" },
    { mode: "kundli-north" as ViewMode, tab: "lagnas", title: "15 Special Lagnas Table", desc: "Hora, Ghati, Bhava, Varnada, Sree, Indu & Special Ascendants", breadcrumb: "Homepage › Positions Panel", keywords: "special lagna hora ghati sree varnada indu" },
    { mode: "kundli-north" as ViewMode, tab: "upagrahas", title: "Upagrahas & Special Points Table", desc: "Gulika, Mandi, Dhuma, Vyatipata, Parivesha, Indrachapa & Upaketu", breadcrumb: "Homepage › Positions Panel", keywords: "upagraha mandi gulika dhuma vyatipata parivesha" },
    { mode: "kundli-north" as ViewMode, tab: "panchanga", title: "Homepage Daily Panchanga Tab", desc: "Birth Panchanga summary right beside the Kundli chart", breadcrumb: "Homepage › Positions Panel", keywords: "daily panchanga birth tithi yoga karana" },
  ].forEach((entry) => {
    items.push({
      id: `tab:${entry.mode}:${entry.tab}`,
      title: entry.title,
      desc: entry.desc,
      kind: "section",
      breadcrumb: entry.breadcrumb,
      badge: "Tab",
      keywords: entry.keywords,
      viewMode: entry.mode,
      tab: entry.tab,
    });
  });

  // 10. Quick Actions
  items.push(
    {
      id: "action:life-report",
      title: "Generate Life Report PDF",
      desc: "Open layperson comprehensive Kundli life reading & downloadable PDF generator",
      kind: "action",
      breadcrumb: "Quick Action",
      badge: "PDF",
      keywords: "life report pdf download summary reading export",
      actionId: "life-report",
    },
    {
      id: "action:settings",
      title: "Settings — Ayanamsha, Node & House System",
      desc: "Configure Lahiri / KP / Raman / Tropical, Mean vs True Node, House System, Upagrahas & Location",
      kind: "action",
      breadcrumb: "Quick Action",
      badge: "Config",
      keywords: "settings config lahiri kp raman tropical mean node true node whole sign sripati equal bhava chalit location gps",
      actionId: "settings",
    },
    {
      id: "action:live-now",
      title: "Live Now (Current Sky & GPS)",
      desc: "Snap chart immediately to the present moment and device location",
      kind: "action",
      breadcrumb: "Quick Action",
      badge: "Live",
      keywords: "live now current time gps transit reset",
      actionId: "live-now",
    },
    {
      id: "action:voice-wake",
      title: "PC Voice Wake Setup ('Purohitji')",
      desc: "Configure hands-free voice launch script for Windows or Mac",
      kind: "action",
      breadcrumb: "Quick Action",
      badge: "Voice",
      keywords: "voice wake mic purohitji launcher",
      actionId: "voice-wake",
    }
  );

  return items;
}

export const STATIC_SEARCH_CATALOG: GlobalSearchItem[] = buildStaticSearchCatalog();

/**
 * Adds live chart entities (planets, upagrahas) and saved/cached DOBs to the search index.
 */
export function buildLiveSearchItems(params: {
  ephemeris?: EphemerisResult | null;
  savedProfiles?: BirthProfile[];
  cachedDobs?: CachedDobEntry[];
}): GlobalSearchItem[] {
  const items: GlobalSearchItem[] = [];

  if (params.ephemeris) {
    Object.values(params.ephemeris.planets).forEach((p) => {
      const deg = (((p.siderealLongitude % 30) + 30) % 30).toFixed(2);
      items.push({
        id: `planet:${p.id}`,
        title: `${p.name} (${p.rashi.englishName} ${deg}° · H${p.house})`,
        desc: `Inspect ${p.name} in ${p.nakshatra.sanskritName} Pada ${p.nakshatra.pada}${p.isRetrograde ? " • Retrograde" : ""}`,
        kind: "planet",
        breadcrumb: "Active Chart › Planets",
        badge: `H${p.house}`,
        keywords: `${p.name} ${p.rashi.englishName} ${p.rashi.sanskritName} ${p.nakshatra.sanskritName} ${PLANET_ALIASES[p.name] || ""}`,
        entityId: p.id,
      });
    });

    Object.values(params.ephemeris.upagrahas).forEach((u) => {
      const deg = (((u.siderealLongitude % 30) + 30) % 30).toFixed(2);
      items.push({
        id: `upagraha:${u.id}`,
        title: `${u.name} (${u.rashi.englishName} ${deg}° · H${u.house})`,
        desc: `Inspect Upagraha shadow point in ${u.nakshatra.sanskritName} Pada ${u.nakshatra.pada}`,
        kind: "upagraha",
        breadcrumb: "Active Chart › Upagrahas",
        badge: "Upagraha",
        keywords: `${u.name} upagraha shadow point ${u.rashi.englishName} ${u.nakshatra.sanskritName}`,
        entityId: u.id,
      });
    });
  }

  for (const profile of params.savedProfiles ?? []) {
    items.push({
      id: `profile:${profile.id}`,
      title: profile.name,
      desc: `Saved Chart · ${profile.dob || profile.dateIso.slice(0, 10)} · ${profile.location.cityName}`,
      kind: "saved",
      breadcrumb: "Saved Birth Charts",
      badge: "Saved",
      keywords: `${profile.name} ${profile.location.cityName} ${profile.dob || ""} ${profile.notes || ""} chart profile`,
      profileId: profile.id,
    });
  }

  for (const dob of params.cachedDobs ?? []) {
    items.push({
      id: `cached:${dob.id}`,
      title: dob.label,
      desc: `Recent Cached DOB · ${dob.dob} ${dob.time} · ${dob.location.cityName}`,
      kind: "saved",
      breadcrumb: "Recent Cached DOBs",
      badge: "Cache",
      keywords: `${dob.label} ${dob.profileName || ""} ${dob.dob} ${dob.location.cityName} recent dob cache`,
      cachedDobId: dob.id,
    });
  }

  return items;
}

/**
 * Multi-token ranked global search across every page, deep section, divisional chart,
 * live planet/upagraha, saved chart, and quick action.
 */
export function runGlobalSearch(
  items: readonly GlobalSearchItem[],
  query: string,
  categoryFilter: SearchFilterCategory = "All",
  maxResults: number = 60
): ScoredSearchResult[] {
  const q = query.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

  const scored: ScoredSearchResult[] = [];

  for (const item of items) {
    if (categoryFilter !== "All" && KIND_TO_FILTER[item.kind] !== categoryFilter) {
      continue;
    }

    if (tokens.length === 0) {
      // Empty query: prioritize Pages & top Yogini/key items cleanly
      const baseScore =
        item.kind === "page" ? 100 : item.id.startsWith("yogini:active") ? 95 : item.kind === "action" ? 85 : item.kind === "varga" ? 70 : item.kind === "saved" ? 65 : 40;
      scored.push({ ...item, score: baseScore });
      continue;
    }

    const titleLow = item.title.toLowerCase();
    const descLow = item.desc.toLowerCase();
    const breadLow = item.breadcrumb.toLowerCase();
    const badgeLow = (item.badge || "").toLowerCase();
    const kwLow = item.keywords.toLowerCase();
    const haystack = `${titleLow} ${badgeLow} ${breadLow} ${kwLow} ${descLow}`;

    // Strict AND match across all query tokens
    let matchedAll = true;
    let score = 0;

    if (titleLow === q) score += 140;
    else if (titleLow.startsWith(q)) score += 90;
    else if (titleLow.includes(q)) score += 65;

    for (const tok of tokens) {
      if (!haystack.includes(tok)) {
        matchedAll = false;
        break;
      }

      const wordRe = new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
      if (wordRe.test(titleLow)) score += 45;
      else if (titleLow.includes(tok)) score += 28;

      if (badgeLow === tok) score += 35;
      if (wordRe.test(kwLow)) score += 24;
      else if (kwLow.includes(tok)) score += 12;

      if (breadLow.includes(tok)) score += 10;
      if (descLow.includes(tok)) score += 8;
    }

    if (!matchedAll) continue;

    // Slight boost to direct pages and curated deep sections when scores tie
    if (item.kind === "page") score += 6;
    if (item.id.startsWith("yogini:")) score += 8;

    scored.push({ ...item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return scored.slice(0, maxResults);
}
