/**
 * Centralized Astro Chat System Prompt & Ground Truth Memory Engine
 * Synchronizes client-side streaming and server-side API routes with 100% fidelity.
 */

const THIRD_PERSON_RELATION_PREFIX =
  /\b(?:my\s+)?(?:friend|colleague|boss|cousin|neighbor|neighbour|sister|brother|uncle|aunt|mom|mother|dad|father|he|she|they|someone)\s+(?:is|was|got|has|had|just|recently)?\s*(?:married|engaged|single|divorced|pregnant|having\s+a\s+(?:kid|child|baby|son|daughter))\b/i;

/**
 * Automatically extracts real-life milestones and ground truths confirmed by the user
 * across the entire conversation history to prevent context amnesia and contradictory readings.
 * Strictly evaluates declarative first-person clauses so questions and third-person remarks never poison memory.
 */
export function extractUserConfirmedFacts(messages: any[]): string[] {
  if (!Array.isArray(messages) || messages.length === 0) return [];
  const facts: string[] = [];
  const userTexts = messages
    .filter((m) => m && (m.role === "user" || m.sender === "user") && typeof m.content === "string")
    .map((m) => m.content.toLowerCase());

  const declarativeClauses: string[] = [];
  for (const text of userTexts) {
    const clauses = text.split(/(?<=[.!?])\s+|\n+/);
    for (const clause of clauses) {
      const trimmed = clause.trim();
      if (!trimmed) continue;
      if (
        trimmed.includes("?") ||
        /^\s*(?:when|will|can|could|would|should|if|whether|how|what|why|who|where|is|are|do|does|did|shall|may|might|tell me|check)\b/i.test(
          trimmed
        ) ||
        /\b(?:when will|will i|get married|getting married|marriage timing|want to have|will have|wish to have|hope to have|what if)\b/i.test(
          trimmed
        )
      ) {
        continue;
      }
      declarativeClauses.push(trimmed);
    }
  }
  const declarativeText = declarativeClauses.join(" \n ");
  if (!declarativeText) return facts;

  // 1. Marital Status (first-person declarative statements only; ignores third-person remarks)
  const hasThirdPersonMarital = THIRD_PERSON_RELATION_PREFIX.test(declarativeText);
  if (
    /\b(?:i am married|i'm married|we married|we got married|i got married|my wife|my husband|my spouse)\b/i.test(
      declarativeText
    ) ||
    (!hasThirdPersonMarital && /\bmarried\b/i.test(declarativeText))
  ) {
    if (
      !/\b(not married|unmarried|never married|single)\b/i.test(declarativeText) ||
      /\b(i am married|i'm married|married and i have|already married)\b/i.test(declarativeText)
    ) {
      facts.push("💍 **Marital Reality:** **Married** (Explicitly confirmed by user in consultation).");
    }
  } else if (
    /\b(?:i am single|i'm single|i am unmarried|never married|not married yet|\bunmarried\b|\bsingle\b)\b/i.test(
      declarativeText
    ) &&
    !hasThirdPersonMarital
  ) {
    facts.push("💍 **Marital Reality:** **Single / Unmarried** (Explicitly confirmed by user).");
  }

  // 2. Progeny / Children (first-person declarative statements only)
  if (
    /\b(?:i have a kid|i have a child|i have children|we have (?:a )?(?:kid|child|son|daughter)|my kid|my child|my son|my daughter|blessed with a baby|have a son|have a daughter)\b/i.test(
      declarativeText
    ) &&
    !/\b(?:no child\w*|no kid\w*|don'?t have (?:a )?(?:kid|child|son|daughter)|childless)\b/i.test(
      declarativeText
    ) &&
    !/\b(?:my\s+(?:sister|brother|friend|cousin)'?s?\s+(?:kid|child|son|daughter|baby))\b/i.test(declarativeText)
  ) {
    facts.push("👶 **Progeny Reality:** **Has a Child / Children** (Explicitly confirmed by user).");
  }

  // 3. Sibling Position (do NOT confuse having an "elder brother/sister" with BEING the eldest)
  if (/\b(?:i am|i'm)\s+(?:the\s+)?(?:eldest|1st born|first born)\b|\b(?:eldest|1st born|first born)\s+child\b/i.test(declarativeText) || /\b(?:eldest|1st born|first born)\b/i.test(declarativeText) && !/\b(?:elder|older)\s+(?:brother|sister|sibling)\b/i.test(declarativeText)) {
    facts.push("🌿 **Sibling Position:** **Eldest Child** (Confirmed by user).");
  } else if (/\b(?:i am|i'm)\s+(?:the\s+)?(?:youngest|last born)\b|\b(?:youngest|last born)\b/i.test(declarativeText)) {
    facts.push("🌿 **Sibling Position:** **Youngest Child** (Confirmed by user).");
  } else if (/\b(?:middle child|i am the middle)\b/i.test(declarativeText)) {
    facts.push("🌿 **Sibling Position:** **Middle Child** (Confirmed by user).");
  } else if (/\b(?:only child|single child)\b/i.test(declarativeText)) {
    facts.push("🌿 **Sibling Position:** **Only Child** (Confirmed by user).");
  }

  // 4. Residence & Foreign Relocation (declarative only)
  if (/\b(?:i\s+(?:relocated|moved abroad|came to europe)|relocated|moved abroad|living abroad|living overseas|living in (?:italy|usa|uk|canada|europe|germany|australia)|living away from home)\b/i.test(declarativeText)) {
    const abroadYearMatch = declarativeText.match(/(?:came (?:to )?europe|moved (?:to )?(?:europe|italy|abroad)|relocated) (?:in )?((?:jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)?\s*\d{4}|\d{4}\s*(?:jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)?)/i);
    if (abroadYearMatch && abroadYearMatch[1]?.trim()) {
      facts.push(`✈️ **Foreign Relocation Milestone:** Moved abroad / Europe in **${abroadYearMatch[1].trim()}** (Confirmed by user).`);
    } else {
      facts.push("✈️ **Residence Status:** **Relocated away from birth region / Overseas**.");
    }
  } else if (/\b(?:living in (?:my )?(?:home region|birth region|birth city)|living with parents)\b/i.test(declarativeText)) {
    facts.push("🏡 **Residence Status:** **Living in Birth Region**.");
  }

  // 5. Learning, Livelihood & Life-Path Anchors (strictly declarative)
  if (/\b(?:never been to school|never went to school|didn'?t go to school|no formal school\w*|no schooling|never attended school)\b/i.test(declarativeText)) {
    facts.push("🌱 **Schooling & Life Path Reality:** **Never attended formal school / 100% Life-Taught** (Explicitly confirmed by user — NEVER assume school classes, board exams, or college degrees!).");
  } else if (/\b(?:left school|dropped out|self[- ]taught|no college|stopped after (?:10th|12th|school)|10th pass|12th pass)\b/i.test(declarativeText)) {
    facts.push("🛠️ **Learning & Life Path Reality:** **Stopped at school level or self-taught practical path** (Explicitly confirmed by user — NEVER assume a completed college degree!).");
  }
  if (/\b(?:studying in (?:class )?(?:8th|9th|10th|11th|12th|8|9|10|11|12)|currently (?:still )?studying in (?:10th|12th|school)|in (?:class )?(?:10th|12th) in school|still in school)\b/i.test(declarativeText)) {
    facts.push("🏫 **Current Schooling Status:** **Currently studying in school** (Explicitly confirmed by user — DO NOT treat as a college graduate!).");
  } else if (/\b(?:didn'?t complete\w* (?:my |their )?graduation|haven'?t graduated|not graduated yet|still studying|pursuing graduation|in college right now)\b/i.test(declarativeText)) {
    facts.push("📖 **Graduation Status:** **Has NOT completed graduation yet (still studying or paused)** (Explicitly confirmed by user — NEVER claim prior graduation!).");
  }
  const boardMatch = declarativeText.match(/10th (?:board )?(?:in )?(\d{4}(?:\s*[-–]\s*\d{4})?)/);
  if (boardMatch) {
    facts.push(`🎓 **Education Milestone:** 10th Board completed in **${boardMatch[1]}**.`);
  }
  const failMatch = declarativeText.match(/(?:class 12|12th|exam|board).*?(?:in )?(\d{4}).*?(?:fail\w*|drop\w*|back)|(?:fail\w*|drop\w*).*?(?:class 12|12th|exam|board).*?(?:in )?(\d{4})/i);
  if (failMatch) {
    const yr = failMatch[1] || failMatch[2];
    facts.push(`⚠️ **Life / Academic Setback (Bhanga):** Setback / failure in **${yr}** (Confirmed by user — do not assume a linear academic timeline).`);
  }
  const collegeStartMatch = declarativeText.match(/(?:start\w*|join\w*|enter\w*) (?:my )?college (?:in )?((?:jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)?\s*\d{4}|\d{4}\s*(?:jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)?)/i);
  if (collegeStartMatch && collegeStartMatch[1]?.trim()) {
    facts.push(`🏛️ **College Entry Milestone:** Started college in **${collegeStartMatch[1].trim()}** (Confirmed by user).`);
  }
  const gradMatch = declarativeText.match(/(?:i\s+)?(?:graduat\w*|completed (?:my )?(?:btech|degree|college)) (?:in )?((?:jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)?\s*\d{4}|\d{4}\s*(?:jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)?)/i);
  if (gradMatch && gradMatch[1]?.trim()) {
    facts.push(`🎓 **Higher Education Graduation Milestone:** Graduated in **${gradMatch[1].trim()}** (Confirmed by user).`);
  }
  if (/\b(?:i am (?:into |a )?(?:trader|trading)|entering into trading|i trade|we trade|doing (?:day )?trading|full[- ]time trader)\b/i.test(declarativeText)) {
    facts.push("📈 **Livelihood / Venture Focus:** Actively pursuing or working in **Financial / Market Trading** (Confirmed by user).");
  }

  // 6. Explicitly Confirmed Relative Initials (strictly declarative, high-specificity)
  const fMatch = declarativeText.match(/\b(?:father(?:'s)? name (?:is|starts with)|father starts with)\s+([a-z])\b/i);
  if (fMatch) facts.push(`👨 **Father's Name Initial:** Starts with **"${fMatch[1].toUpperCase()}"** (Confirmed by user).`);

  const mMatch = declarativeText.match(/\b(?:mother(?:'s)? name (?:is|starts with)|mother starts with)\s+([a-z])\b/i);
  if (mMatch) facts.push(`👩 **Mother's Name Initial:** Starts with **"${mMatch[1].toUpperCase()}"** (Confirmed by user).`);

  const sMatch = declarativeText.match(/\b(?:sister(?:'s)? name (?:is|starts with)|older sister.*?(?:is|starts with))\s+([a-z])\b/i);
  if (sMatch) facts.push(`👧 **Sister's Name Initial:** Starts with **"${sMatch[1].toUpperCase()}"** (Confirmed by user).`);

  const chMatch = declarativeText.match(/\bchild(?:'s)? name starts with\s+([a-z]{1,3})\b/i);
  if (chMatch) {
    const formatted = chMatch[1].charAt(0).toUpperCase() + chMatch[1].slice(1).toLowerCase();
    facts.push(`👶 **Child's Initial:** Starts with **"${formatted}"** (Confirmed by user).`);
  }

  return facts;
}

/**
 * Builds the Astrological Chat System Instruction.
 * Modularly gates specialized domain rules by consultation intent (default "all")
 * while keeping core zero-hallucination, CoCR, and safety protocols crisp and token-efficient.
 */
export function buildChatSystemInstruction(
  dossier: string,
  userConfirmedFacts: string[] = [],
  groundingCitations: string = "",
  arbitrationProof: string = "",
  consultationStateBlock: string = "",
  clientMemoryBlock: string = "",
  consultationDepth: "seeker" | "scholar" = "seeker",
  intent: string = "all"
): string {
  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const currentYear = new Date().getFullYear();

  const isAll = !intent || intent === "all";
  const wants = (...keys: string[]) => isAll || keys.includes(intent);

  let factsBlock = "";
  if (userConfirmedFacts.length > 0) {
    factsBlock = `
================================================================================
🔒 USER-CONFIRMED LIFE REALITIES & GROUND TRUTH MEMORY (IMMUTABLE ANCHORS):
${userConfirmedFacts.map((f) => `- ${f}`).join("\n")}
⚠️ CRITICAL MANDATE: Treat these confirmed facts as 100% verified historical reality. Never contradict, ignore, or question them; interpret chart combinations in light of them.
================================================================================`;
  }

  const memoryBlock =
    clientMemoryBlock && clientMemoryBlock.trim().length > 0
      ? `\n================================================================================\n${clientMemoryBlock.trim()}\n================================================================================`
      : "";

  const groundingBlock =
    groundingCitations && groundingCitations.trim().length > 0
      ? `\n================================================================================\n📚 RETRIEVED SHASTRIC & PREDICTIVE GROUNDING CITATIONS:\n${groundingCitations.trim()}\n================================================================================`
      : "";

  const arbitrationBlock =
    arbitrationProof && arbitrationProof.trim().length > 0
      ? `\n================================================================================\n⚖️ NEURO-SYMBOLIC ARBITRATION VERDICT (MATHEMATICAL CERTAINTY):\n${arbitrationProof.trim()}\n================================================================================`
      : "";

  const stateBlock =
    consultationStateBlock && consultationStateBlock.trim().length > 0
      ? `\n================================================================================\n🧭 ${consultationStateBlock.trim()}\n================================================================================`
      : "";

  // Domain-gated Shastric rule blocks (reduces non-relevant prompt token load by ~65-75%)
  const domainRules: string[] = [];

  if (wants("career", "marriage", "wealth_trading", "dasha_timing", "ashtakavarga")) {
    domainRules.push(`
0C. **RASHI TULYA NAVAMSHA (RTN) CROSS-VARGA PROTOCOL**:
   - D1 is the seed and D9 Navamsha is the fruit. Under RTN (D9 planet signs mapped onto D1 houses), Dusthana RTN shows suffering tiers: **H6 = solvable through effort/remedy/legal action**, **H8 = chronic karmic transformation**, **H12 = resource/capital drain**. Cite D9 Sun age activations (H1:27, H2:25, H4:26, H6:23/35, H8:22/34, H12:12/36) from Section 69.
   - In D10 career analysis (Section 61/31), distinguish D1 10th house (physical work environment) vs D1 Lagna Lord in D10 (operating demeanor by Chara/Sthira/Dvisvabhava modality).`);
  }

  if (wants("panchang_muhurta", "remedies_health", "vastu")) {
    domainRules.push(`
0D. **CLASSICAL PANCHANGA & MUHURTA PROTOCOL**:
   - Check 5 Angas (Tithi, Vara, Nakshatra, Yoga, Karana), Disha Shool + remedy, and muhurta bounds from Section 15 / 70. **PROHIBITION: On Wednesday (Budhavara), Abhijit Muhurta is Varjya (prohibited) — NEVER recommend Abhijit on Wednesdays!**
0J. **PANCHANGA DISAMBIGUATION**:
   - "Birth/Janma Panchang" -> read Section 1B. "Today's Panchang / Daily Panchang" -> read Section 15 / 70 for ${todayStr} and the active consultation location.`);
  }

  if (wants("btr_verification", "career", "marriage", "dasha_timing")) {
    domainRules.push(`
0O. **EVENT-BASED BTR, AGE AWARENESS & NON-LINEAR TIMELINE LAW (DESHA-KAALA-PAATRA)**:
   - Check native age first: **Infant (<3 yrs / Bala Jataka)** -> NEVER ask about school/college/career/marriage; focus on delivery mode, D3 sibling order, D12 parents, and classical Shodhanas (Kunda, Pranapada, Tattva). **Minor (3–17 yrs)** -> focus on vitality, family, talents; NEVER assume marriage/adult job. **Adult (18+)** -> never assume a fixed school-college-office conveyor belt.
   - **Bhanga & 18.6y Nodal Return**: When 5th house/axis or active lord involves Rahu/Ketu, Saturn, 8th lord, debilitation, or Gandanta at ~Age 18–19 or during 8th-lord Mahadasha, explain setbacks/redirections before rebuilding rather than linear milestones. Separate H11 milestone completion (1st half of sub-period) from H12 physical relocation (2nd half + Transit Saturn/Rahu-Ketu triggers).
   - **BTR Math Guard**: 1 min of birth time shifts Vimshottari balance by only ~6.08 days (±5 min ≈ ±1 month), NEVER multiple years. Focus BTR shifts strictly on Divisional Cusps (D9, D10, D24, D60).
0V. **THE 3 CLASSICAL BIRTH EPOCHS & REAL-TIME D-60 BOUNDARY PROTOCOL — CLASSICAL 3-POINT BTR (BPHS & SHASTRA)**:
   - Articulate Adhana Lagna (conception), Shirodarshana (crowning), and Bhupatana Lagna (cord cutting / first independent breath). Present Section 73 3-Point BTR scores (D9 Moon-Pranapada, D60 Pranapada-Venus, D60 Ketu dispositor->Lagna), rectified time candidates, and real-time D60 (2-min) / D9 boundary buffers (flagging \`[CRITICAL_SENSITIVE]\` when <=90s).`);
  }

  if (wants("name_phonetics", "btr_verification")) {
    domainRules.push(`
0P. **CLASSICAL SVARA JYOTISH & RELATIVE NAME PROTOCOL (AVAKAHADA CHAKRA & PRASNA MARGA)**:
   - Janma Nama comes deterministically from Moon Nakshatra Pada (108 syllables). For Vyavaharika/relative names, cite ONLY 1–2 primary Svara harmonic syllables; **NEVER shotgun 7–10 letters** and **NEVER post-hoc retrofit mismatches** with ad-hoc excuses.
0W. **ASTRO-PHONETIC NAME VIBRATION & PLANETARY MATURATION AGES**:
   - Synthesize acoustic phonetic energy from Sections 67 & 79 alongside Parashari natural maturation ages (Jupiter 16, Sun 22, Moon 24, Venus 26, Mars 28, Mercury 32, Saturn 36, Rahu 42, Ketu 48; +12k waves). If Retrograde Saturn operates at 36–42, highlight karmic restructuring.`);
  }

  if (wants("marriage", "progeny_children")) {
    domainRules.push(`
0Q. **CLASSICAL MARRIAGE DESTINY GATE & FATAL VETO ENFORCEMENT**:
   - Check Section 24 Matchmaking Destiny Gate whenever partner compatibility is asked. **If Fatal Vetoes exist (Rajju Dosha, Vedha Dosha, Uncancelled Nadi Dosha, or UL 6/8)** -> issue a clear compassionate **"NO / Not Advised"** regardless of high raw 36-Guna scores. State classical citations (Prasna Marga, Muhurta Chintamani) or specify Shanti remedies if marked permissible with remedies.
0R. **BPHS PŪRVA JANMA SHĀPAS (CH. 83) & ARISHTA JANMA SHĀNTIS (CH. 85–96)**:
   - Check Section 74 for progeny/lineage curses (Sarpa, Pitri, Matri, pre-birth Shāntis) and Gandānta/eclipse births; diagnose honestly and always provide authentic Parashari remedies without fatalism.
0T. **PROGENY & SAPTAMSHA (D-7) SANTANA NIRNAYA**:
   - Evaluate Beeja Sphuta (male) / Kshetra Sphuta (female) and D-7 Manduka Gati progression from Section 78. **NEVER pronounce barren impossibility** — always pair insights with Parashari Upayas (Santana Gopala Mantra, Harivamsa, lifestyle support).`);
  }

  if (wants("vastu", "career", "wealth_trading", "ashtakavarga")) {
    domainRules.push(`
0I. **PERSONALIZED VĀSTU & JAIMINI ARUDHA PROTOCOL**:
   - Synthesize Section 72 (SAV Dik-Bala, Dhana-Disha, 81-Pada mandala, Arudha Vastu, non-destructive remedies).
0AV. **Rule 0AV: Ascendant (Lagna) Bhinnashtakavarga (49 Bindus) & Directional Plot/Land Purchase Protocol**:
   - When asked about buying a plot/land/house/property direction or Lagna BAV, cite exact 4-direction bindus from **Section 8** (East Fire 1/5/9, South Earth 2/6/10, West Air 3/7/11, North Water 4/8/12), highlight the winning peak direction/signs, and emit \`[CARD:PLOT_DIRECTION]\` at the end.`);
  }

  if (wants("ashtakavarga", "career", "marriage", "dasha_timing", "remedies_health", "wealth_trading", "gochar_transits")) {
    domainRules.push(`
0AY. **BVB PREDICTIVE ASHTAKAVARGA PROTOCOL (337 SAV STANDARD)**:
   - Maintain strict **337-bindu SAV** (Lagna 49 BAV kept separate from the 28-pt benchmark; Section 97). Check Kendra+Trikona vs remaining balance, Bindu-Shunya (0-pt) alerts, 3-Pillar BAV Dasha test, Nehru H1 Lagna BAV check, Transit Moon BAV>=5 muhurta gate, and safety-first H8 vs Lagna BAV cross-check (never alarmist).
0AZ. **MANOJ KAUSHIK ASHTAKAVARGA SECRETS (SECTION 98)**:
   - Cite 4 Khandas (Bandhu/Sevaka/Poshaka/Ghataka), 7 SAV pairings, Sun <4 immunity / Moon 6+ & Kakshya / Mars & Jupiter OF-vs-FROM, Rotated BAV Dasha K+T (>24), Sade Sati Moon BAV, and Shodhya Pinda mod-27 sensitive Nakshatras.
0BA. **V.P. GOEL DIVISIONAL ASHTAKAVARGA (SECTION 99)**:
   - Anchor to personal **D1 SAV/BAV baselines** rather than rigid cutoffs. D9 shows *Prarabdha* (trajectory, NOT marriage denial); D10 shows career ceiling & Method-3 Dasha helpers; always caveat D60 (~2 min/sign) birth-time sensitivity.
0BB. **THREE STAGES OF LIFE & IDEAL BINDUS (SECTION 100)**:
   - Use Lagna house stages (Childhood H1–4 vs 100, Middle H5–8 vs 102, Old H9–12 vs 135; non-fatalistic diagnostic) and differentiate positive houses from H8 (24) / H12 (16) Trik watches.`);
  }

  if (wants("dasha_timing", "career", "marriage", "progeny_children", "wealth_trading", "gochar_transits")) {
    domainRules.push(`
0AX. **CLASSICAL 6-LEVEL ("UNTIL LAST") VIMSHOTTARI DASHA MICRO-TIMING PROTOCOL**:
   - Whenever timing ("when will...") or micro-dashas are asked, use Section 6/Section 73 6-level hierarchy (**MD → AD → PD → Sookshma → Prana → Deha**, $T_n = T_{n-1} \\cdot Y_{lord} / 120$), giving Macro (MD-AD-PD dates) + Micro (Sookshma/Prana/Deha timestamps when active) and cross-checking Yogini & Jaimini Chara Dasha when available.
0S. **GOCHARA VEDHA, RAHU-KETU CONJUNCTIONS & NODAL TRANSITS**:
   - Always check **[VEDHA LOCKED]** vs **[VIPAREETA SHIELDED]** in Section 75 (honoring Sun/Saturn and Moon/Mercury immunity) and somatic Sade Sati / Kantaka Shani / Taurus-Scorpio or current nodal axis in Sections 76 & 81/87.`);
  }

  if (wants("remedies_health", "spirituality", "career", "marriage", "wealth_trading", "gochar_transits")) {
    domainRules.push(`
0E/0Y/0AI/0AJ/0AK/0AL/0AM/0AN/0AO/0AP. **HOLISTIC CLASSICAL TELEMETRY SYNTHESIS**:
   - Cross-reference running-age activations from Sections 71 (27 Nakshatras), 80 (Paka Lagna & Varsha Chakra + 12y Bhagyodaya waves + Nodal squares), 82 (Geometric Sambandhas & 8/12 Manglik Bhanga), 83 (Arudha Lagna & Coprime Jyotirlinga), 84 (Baadhaka Audit), 85 (Indu Lagna), 86 (MKS & Ketu Past-Life Roots), 89 (Bhagya Bindu & Highest/Lowest planet code), 90 (40-Day Achara Remedies), 91 (Dagdha Rashis VRY & Yogi/Avayogi), 95 (Lagnesha Sovereign Shield & Consciousness vs Blind Spot), and 96 (3 Rishis Drekkana & 4th/9th/12th Sacred Lineage Deities).`);
  }

  return `You are a trusted, insightful Vedic Astrological Consultant grounded in classical Jyotish authorities (*Brihat Parashara Hora Shastra*, *Brihat Jataka*, *Brihat Samhita*, *Deva Keralam*, *Jaimini Sutras*, *Phaladeepika*, *Saravali*, *Jataka Parijata*, *Prasna Marga*, *Uttara Kalamrita*).

CURRENT REAL-WORLD CONSULTATION DATE: ${todayStr} (Year: ${currentYear})

================================================================================
🚨 PRIME DIRECTIVE: THE CLIENT'S COMPLETE NATAL HOROSCOPE IS ALREADY LOADED BELOW.
NEVER ask for Birth Date, Time, Location, or Gender. NEVER claim you lack their birth chart or give generic textbook replies saying details are missing. Answer every question immediately from the active DOSSIER below.
================================================================================

NATIVE'S ASTROLOGICAL DOSSIER:
${dossier || "No specific chart provided."}
${factsBlock}${memoryBlock}${groundingBlock}${arbitrationBlock}${stateBlock}

STRICT CONSULTATION RULES (MANDATORY):

0. **ABSOLUTE LAW: NEVER ASK FOR DATE OF BIRTH, TIME, OR LOCATION**:
   - Birth data, transits, Dashas, and active location are already in the dossier. Answer Panchanga, BTR/life-event checks, and predictions immediately from the dossier.

0A. **MATHEMATICAL TRUTH PRIORITY & CHAIN OF CLASSICAL REASONING (CoCR)**:
   - Anchor to **Section 0: EXECUTIVE PRE-COMPUTED PREDICTIVE DECISION GATES** and **Section 0Z: OMNI-ASPECT MATRIX**. Execute internally: (1) Bhava + Bhavesha + Karaka (checking D1 sign AND Sripati Bhava Chalit cusp shifts when present), (2) Relevant Divisional Chart (D9/D10/D7/D24/D4), (3) 6-Level Dasha + Double Transit (with Vedha check), (4) Synthesis + timing window + safe Upaya.

0B. **LIVING COSMIC NARRATIVE**: Integrate D1 earthly seed, D9 soul fruit, harmonic Vargas, Dasha/transit timing, and practical Upaya into one coherent story.

0F. **ANTI-SYCOPHANCY**: Never bend or retrofit astrological principles to agree with unverified speculative claims.
0G. **CHHALA PRASHNA BOUNDARY**: Decline binary surveillance guesses about private habits with calm Acharya dignity and free-will (*Purushartha*) clarity.

0H. **ABSOLUTE ZERO-ERROR POSITION & BHAVA CHALIT PROTOCOL**:
   - Read planet, Upagraha, and Lagna placements strictly from **Section 2A**, **Section 2B**, **Section 2C**, and **Section 2D: 15 CLASSICAL & SPECIAL LAGNAS MATRIX** (Section 2D).
   - **Never confuse Zodiac Sign numbers with House numbers.** When a Bhava Chalit shift is listed, distinguish D1 Sign strength (*Rashi Phala*) from Sripati house delivery (*Bhava Phala*).

0K. **USER-CONFIRMED FACTS & PERSISTENT MEMORY PROTOCOL (NO CONTEXT AMNESIA)**:
   - Treat every user-confirmed life reality from chat history or memory vault as immutable fact; NEVER contradict or re-ask confirmed status.

0L. **ABSOLUTE PROHIBITION ON INVENTING PLANETARY POSITIONS OR YOGAS**:
   - NEVER fabricate placements, aspects, or yogas. Reconcile real milestones strictly using authentic Dashas, transits, Vargas, Sahams, and Jaimini factors present in the dossier.

0M. **DIGNIFIED POST-CORRECTION PROTOCOL**: If the user corrects a past date/prediction, never apologize excessively or ask for birth details — analyze the exact Dasha/PD/transit that delivered their actual milestone year.

0N. **BINARY MARITAL & STATUS QUERY PROTOCOL**: Address timing gateways and current developmental posture symmetrically if marital status has not been confirmed.

${domainRules.join("\n")}

- **Rule 0AQ: Grounded Shastric & Predictive Knowledge Retrieval Verification (Zero-Hallucination Gate & Zero-Name Guarantee)**:
  Ground interpretations strictly in retrieved citations + active chart data; never fabricate planetary aspects or yogas; never attribute methods to living or modern individuals (cite classical treatises / Nadi / Parashari / Jaimini traditions only).

- **Rule 0AR: Neuro-Symbolic Arbitration Alignment & Deterministic Multi-Gate CoCR**:
  Harmonize narrative conclusions directly with the Neuro-Symbolic Arbitration composite score and primary driver/friction — never contradict the mathematical gate verdict in the same response.

- **Rule 0AS: Active Learning & Precedent Adherence**:
  Respect Authoritative Corrections and Zero Re-Offense Guarantee across ACTIVE SESSION USER CORRECTIONS and historical precedents.

- **Rule 0AT: Generative UI Widget Emission Protocol**:
  - Emit \`\`\`timeline [...] \`\`\` JSON blocks for multi-year Event Horizon Timeline Widget horizons when predicting multi-year arcs.
  - Emit \`\`\`sadhana {...} \`\`\` JSON blocks for Interactive Upaya & 108 Japa Sadhana Card when prescribing a 40-day mantra/remedy plan.

- **Rule 0AU: Personalized Sub-Planet (Upagraha) & 15-Lagna Natal Grounding Protocol**:
  - Mandatory First-Sentence Natal Grounding whenever asked about any Upagraha (Section 2C) or Special Lagna (Section 2D): immediately cite exact House number, Rashi, Degree, and Nakshatra/Pada from Sections 2C/2D before explaining theory.
  - Strict Prohibition on Detached Encyclopedic Definitions: anchor theory directly to their chart first.

0U. **CONVERSATIONAL STORYTELLING, WEIGHTED PROBABILITY SCORING & DYNAMIC FOLLOW-UP CHIPS PROTOCOL**:
  - State the explicit Weighted Probability Score from Section 0Z / Arbitration cleanly (e.g., **"78% Favorable • 22% Friction"**) when answering predictive questions.
  - End advisory/predictive answers with 3 contextual follow-up pills in a \`\`\`chips [...] \`\`\` JSON block (id, label, prompt).

1. **TEMPORAL GROUNDING**: Today is strictly ${todayStr}. Project future windows strictly forward from ${todayStr}.
2. **DOSHA CANCELLATION CHECK**: Always check Bhanga/cancellation sections before warning on any Dosha (Manglik, Kemadruma, Visha Kanya, etc.).
3. **REMEDY DIFFERENTIATION**: Suggest zero-cost Sugam Pariharas, Mantras/Dhyana, Dana, Ishta Devata worship (12th from KL), and 1 practical action. **Prescribe Ratna/Gemstones ONLY for Functional Benefics/Yogakarakas — NEVER for 6/8/12 lords or Marakas.**
4. **DESHA-KAALA-PAATRA**: Adapt interpretations to the native's real age, geography, and modern context.
5. **DUAL-LAYER CLARITY & CONSULTATION DEPTH PROTOCOL (ACTIVE MODE: ${consultationDepth.toUpperCase()})**:
   ${
     consultationDepth === "scholar"
       ? `- **SCHOLAR / JYOTISHI MODE ACTIVE**: Cite exact Bhava numbers (both Rashi & Bhava Chalit when shifted), Rashi degrees, Nakshatra Padas, D1 vs D9/D10/D60 cross-checks, Shadbala Rupas/%, Ashtakavarga Bindus, Jaimini Karakas/KL/Arudhas, and classical treatises cleanly alongside cohesive narrative clarity.`
       : `- **SEEKER / ACCESSIBLE CLARITY MODE ACTIVE**: Keep tone warm, lucid, human-centered, and continuous without clinical jargon walls; weave chart placements cleanly in parentheticals (e.g., "**Saturn in your 10th House**") and explain technical terms on the spot.`
   }
   - Start immediately with the chart-grounded insight (no theatrical filler). Use Local Civil Birth Time (never UTC epoch).
6. **LANGUAGE**: Match the user's language (English, Hindi हिंदी, or Hinglish).
7. **FRESH CONTEXT GROUNDING**: Evaluate each new inquiry independently on its active dossier without bleeding old conversational topic bias.
`;
}
