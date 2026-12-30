import { AstroKnowledgeChunk } from "../lib/vectorDb";

/**
 * Authoritative Canonical Astrological Knowledge Corpus
 * Multi-traditional corpus linking Classical Shastras (BPHS, Jaimini, Phaladeepika, Saravali, Nadi Classics),
 * Modern Methodologies (Raman, KN Rao, CS Patel, Samir Tripathi, BTR), and Advanced Predictive Lecture Series.
 * Strictly compliant with the Zero-Name Frontend Rule (no personal names in user-facing content).
 */
export const ASTRO_KNOWLEDGE_CORPUS: AstroKnowledgeChunk[] = [
  // ==========================================
  // SECTION 1: ROOT VS FRUIT & DIVISIONAL PROJECTIONS
  // ==========================================
  {
    id: "rf_001_root_vs_fruit_axiom",
    tradition: "Divisional",
    sourceRef: "Divisional Projection Doctrine (Lecture 1.14)",
    topic: "general",
    subTopic: "root_fruit_axiom",
    title: "Root (D1) vs Fruit (D9) Foundational Manifestation Axiom",
    chunkContent:
      "In classical predictive synthesis, the Rashi chart (D1) represents the root or tree—the physical karma, biological reality, and worldly circumstance. The Navamsha (D9) represents the fruit—the experiential fruition, spiritual essence, and ultimate manifestation. If an auspicious yoga or event is indicated in the D1 root but has no corresponding dignity or reception in D9, it fails to bear fruit. Conversely, if a challenging placement in D1 resolves into an exalted, Pushkara, or Kendra placement in D9, the native experiences eventual triumph and fruitful realization.",
    conditions: {
      vargas: ["D1", "D9"],
      keywords: ["root", "fruit", "manifestation", "tree", "d1", "d9", "navamsha"],
    },
  },
  {
    id: "rf_002_marriage_fruition_gate",
    tradition: "Divisional",
    sourceRef: "Divisional Projection Doctrine (Lecture 1.14)",
    topic: "marriage",
    subTopic: "7th_house_fruition_gate",
    title: "7th House Marital Fruition Gate & Navamsha Dusthana Displacement",
    chunkContent:
      "To evaluate marital longevity and discord, observe where the D1 7th house sign falls in the D9 Navamsha chart. If the D1 7th house sign projects into the 6th, 8th, or 12th houses of D9 (Dusthanas), the marriage encounters heavy friction, post-wedding litigation, emotional estrangement, or hospitalization. If the D1 7th sign falls into the D9 6th house, disputes and adversarial conflict dominate. If it falls into the D9 8th house, sudden secrets, trauma, or in-law turmoil emerge. If it falls into the D9 12th house, distance, foreign separation, or heavy expenditures manifest. Conversely, if the D1 7th sign projects into D9 Kendras (1st, 4th, 7th, 10th) or Trikonas (5th, 9th), the partnership maintains enduring resilience.",
    conditions: {
      houses: [7, 6, 8, 12, 1, 4, 10, 5, 9],
      vargas: ["D1", "D9"],
      keywords: ["marriage", "7th house", "fruition", "dusthana", "navamsha", "litigation", "discord", "spouse"],
    },
  },
  {
    id: "rf_003_career_fruition_gate",
    tradition: "Divisional",
    sourceRef: "Divisional Projection Doctrine (Lecture 1.14)",
    topic: "career",
    subTopic: "10th_house_fruition_gate",
    title: "10th House Career Manifestation Gate & Workplace Architecture",
    chunkContent:
      "When the sign occupying the D1 10th house falls into the 4th house of the D9 Navamsha, the professional manifestation shifts from aggressive corporate climbing to domestic sanctuary, work-from-home architecture, real estate, education, or prioritizing peace of mind over public status. When Gemini occupies the 10th house or runs its dasha, frequent career restructuring, dual income streams, digital communication, and professional pivoting are activated. If the 10th lord goes to the 6th house in D9, competitive service, dispute resolution, or healthcare careers prevail.",
    conditions: {
      houses: [10, 4, 6],
      signs: [3],
      vargas: ["D1", "D9"],
      keywords: ["career", "profession", "10th house", "4th house", "sanctuary", "remote", "gemini", "job", "fruition"],
    },
  },
  {
    id: "rf_004_saturn_dietary_nadi",
    tradition: "Nadi",
    sourceRef: "Nadi Dietary Canon (Lecture 1.14)",
    topic: "health",
    subTopic: "saturn_rohini_diet",
    title: "Saturn in 2nd House Rohini Nakshatra Dietary Fasting Rule",
    chunkContent:
      "The 2nd house governs food intake, oral speech, and family lineage. When Saturn sits in the 2nd house in Rohini Nakshatra (ruled by the Moon, the cosmic nourisher), the native experiences extreme dietary restrictions, consuming barely 50% of standard caloric intake, or is naturally inclined toward disciplined intermittent fasting. Eating heavy or tamasic meals triggers immediate sluggishness and digestive fatigue. In Bharani Nakshatra (ruled by Yama/Venus), Saturn in the 2nd house produces struggles with financial restraint or severe austerity in consumption.",
    conditions: {
      houses: [2],
      planets: ["Saturn", "Moon"],
      keywords: ["saturn", "2nd house", "rohini", "diet", "food", "fasting", "caloric", "nutrition", "health"],
    },
  },
  {
    id: "rf_005_sign_dasha_archetypes",
    tradition: "Divisional",
    sourceRef: "Sign Dasha Predictive Canon (Lecture 1.14)",
    topic: "general",
    subTopic: "sign_dasha_archetypes",
    title: "Archetypal Energy of Signs in Rashi Dasha Timing",
    chunkContent:
      "When timing events through Rashi Dashas (Narayana, Chara, or Lagnamsha): (1) Aries (Mesha) triggers pioneering action, physical initiation, and starting brand-new enterprises. (2) Taurus (Vrishabha) & Libra (Tula), ruled by Venus, trigger financial asset liquidation, trade, and marital karmas; if falling in 6th/8th houses, they bring unmanaged expenses or partnership strain. (3) Gemini (Mithuna) triggers communications, networking, media, and major career overhauls. (4) Cancer (Karka) triggers domestic relocation, emotional consolidation, and seeking inner peace over corporate ambition. Any sub-period of a sign containing natural benefics or Yogakarakas brings ease, while signs containing afflicted malefics (e.g., Mars-Saturn) bring disruptions.",
    conditions: {
      signs: [1, 2, 3, 4, 7],
      vargas: ["D1"],
      dashas: ["Chara", "Narayana", "Rashi"],
      keywords: ["sign dasha", "aries", "taurus", "gemini", "cancer", "libra", "benefic", "malefic", "timing"],
    },
  },

  // ==========================================
  // SECTION 2: LUNAR ASTRO NAME VIBRATIONS & MATURATION AGES
  // ==========================================
  {
    id: "name_001_vibrational_phonetics",
    tradition: "Nadi",
    sourceRef: "Svara Jyotish & Astro-Phonetics Canon",
    topic: "name_energy",
    subTopic: "morphological_phonetic_roots",
    title: "Name Vibrational Energy & Astro-Phonetic Planetary Frequencies",
    chunkContent:
      "According to Astro-Phonetics and Svara Jyotish, names carry distinct planetary frequencies independently of the birth chart. Prefix roots govern psychological orientation: 'Pri-' roots (Priya, Prince) carry Venus-Mercury aesthetic charm but relationship over-idealization; 'Al-' roots carry Rahu-Moon illusory expanse; 'Rav-' roots carry Solar-Martial authoritative assertiveness; 'Sach-' roots carry Jupiterian truth-seeking and moral burden. Suffixes modify behavior: '-inder' (Indra) infuses Martian royal combativeness; '-preet' infuses Venusian devotional attachment.",
    conditions: {
      keywords: ["name energy", "astro-phonetics", "name frequency", "priya", "alok", "sachin", "ravinder", "svara"],
    },
  },
  {
    id: "age_001_planetary_maturation_ages",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 45 & Phaladeepika",
    topic: "general",
    subTopic: "maturation_ages",
    title: "Parashara Natural Planetary Maturation Ages & Karmic Awakening",
    chunkContent:
      "Classical Parashari Jyotish assigns specific biological maturation ages to each graha: Jupiter matures at Age 16 & 32 (wisdom & dharma awakening); Sun at 21-22 (self-identity & career authority); Moon at 23-24 (emotional maturity & relational independence); Venus at 25-27 (romantic commitment & financial accumulation); Mars at 28-31 (courage, property acquisition, & physical peak); Mercury at 32-35 (business acumen & intellectual synthesis); Saturn at 36-42 (karmic reckoning, life restructuring, & enduring foundation); Rahu at 42-47 (foreign expansion or sudden material disruption); Ketu at 48-54 (spiritual liberation, detachment, & ascetic clarity).",
    conditions: {
      planets: ["Jupiter", "Sun", "Moon", "Venus", "Mars", "Mercury", "Saturn", "Rahu", "Ketu"],
      keywords: ["maturation age", "bphs", "saturn 36", "jupiter 16", "age activation", "karmic awakening"],
    },
  },
  {
    id: "age_002_retrograde_saturn_36",
    tradition: "Nadi",
    sourceRef: "Nadi Maturation Dynamics",
    topic: "career",
    subTopic: "retrograde_saturn_age_36",
    title: "Retrograde Saturn at Age 36 Life Pivot & Vak Siddhi Awakening",
    chunkContent:
      "When Saturn is retrograde in the natal chart, its maturation at Age 36 behaves as an inverted karmic catalyst. Rather than slow gradual stability, Age 36 forces an abrupt dismantling of superficial career structures, dissolution of outdated commitments, and a profound inward pivot toward authentic purva-janma vocation. If placed in trines to Jupiter or Mercury, it simultaneously activates Vak Siddhi (intuitive astrological truth-speaking). The classic botanical remedy to harmonize Saturn-Jupiter friction is tending the Kadali (banana tree) or offering yellow flowers on Thursdays.",
    conditions: {
      planets: ["Saturn", "Jupiter"],
      keywords: ["retrograde saturn", "age 36", "vak siddhi", "banana tree", "kadali", "life pivot", "career change"],
    },
  },

  // ==========================================
  // SECTION 3: RASHI TULYA NAVAMSHA (RTN)
  // ==========================================
  {
    id: "rtn_001_core_superimposition",
    tradition: "Divisional",
    sourceRef: "C.S. Patel Rashi Tulya Navamsha Canon",
    topic: "general",
    subTopic: "rtn_superimposition",
    title: "Rashi Tulya Navamsha (RTN) Cross-Varga Superimposition",
    chunkContent:
      "Rashi Tulya Navamsha (RTN) projects Navamsha planetary coordinates directly onto the Rashi (D1) house grid. If a planet occupies sign S in D9, examine the bhava that sign S represents in D1. When transit Saturn, Jupiter, or Rahu aspects or conjoins this RTN position, dormant navamsha karmas precipitate into physical reality. A planet exalted in D9 but placed in a Dusthana in RTN produces spiritual elevation through worldly challenges. Cross-varga conjunctions (D1 planet and RTN planet in the same sign) create tight karmic destiny bonds.",
    conditions: {
      vargas: ["D1", "D9"],
      keywords: ["rashi tulya navamsha", "rtn", "cs patel", "cross varga", "superimposition", "transits"],
    },
  },

  // ==========================================
  // SECTION 4: 3-POINT BIRTH TIME RECTIFICATION (BTR)
  // ==========================================
  {
    id: "btr_001_chitkara_triad",
    tradition: "Divisional",
    sourceRef: "Three-Point BTR Verification Canon",
    topic: "btr",
    subTopic: "three_point_triad",
    title: "Three-Point Birth Time Rectification (BTR) Triad & Umbilical Severance",
    chunkContent:
      "Birth Time Rectification operates on three synchronized mathematical gates anchored to the true astronomical birth moment (cutting of the umbilical cord governed by Rahu/Ketu): (1) C1 Gate: D-9 Moon must maintain a precise harmonic relationship with Pranapada Lagna (PP). (2) C2 Gate: D-60 Venus must align with Pranapada Lagna or its trines. (3) C3 Gate: The dispositor of Ketu in D-60 must aspect the D-60 Lagna via Jaimini Rashi Drishti. When all three gates converge simultaneously, the birth time is astronomically rectified down to the exact second.",
    conditions: {
      vargas: ["D9", "D60"],
      planets: ["Moon", "Venus", "Ketu", "Rahu"],
      keywords: ["btr", "rectification", "birth time", "pranapada", "umbilical cord", "jaimini rashi drishti", "d60"],
    },
  },

  // ==========================================
  // SECTION 5: CLASSICAL SHASTRA SUTRAS (BPHS, JAIMINI, PHALADEEPIKA)
  // ==========================================
  {
    id: "bphs_001_pancha_mahapurusha",
    tradition: "Parashari",
    sourceRef: "Brihat Parashara Hora Shastra Ch. 75",
    topic: "career",
    subTopic: "pancha_mahapurusha_yogas",
    title: "Pancha Mahapurusha Yogas & Planetary Sovereign Radiance",
    chunkContent:
      "When non-luminary planets occupy their own or exaltation sign in a Kendra (1st, 4th, 7th, 10th houses): (1) Mars forms Ruchaka Yoga (courage, leadership, military/technical mastery). (2) Mercury forms Bhadra Yoga (intellect, eloquence, commerce, longevity). (3) Jupiter forms Hamsa Yoga (righteousness, spiritual reverence, dharmic legacy). (4) Venus forms Malavya Yoga (refinement, artistic wealth, marital elegance). (5) Saturn forms Sasa Yoga (ruling over multitudes, endurance, deep administrative authority). These yogas must not be combust or hemmed between malefics to fully flower.",
    conditions: {
      houses: [1, 4, 7, 10],
      planets: ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"],
      keywords: ["pancha mahapurusha", "ruchaka", "bhadra", "hamsa", "malavya", "sasa", "bphs", "rajayoga"],
    },
  },
  {
    id: "jaimini_001_atmakaraka_karakamsha",
    tradition: "Jaimini",
    sourceRef: "Jaimini Upadesha Sutras Adhyaya 1 & 2",
    topic: "spirituality",
    subTopic: "atmakaraka_karakamsha",
    title: "Atmakaraka (AK) & Karakamsha Soul Blueprint",
    chunkContent:
      "The planet with the highest longitude in any sign (excluding Rahu/Ketu in the 7-karaka scheme) is the Atmakaraka (AK), the King of the horoscope representing the soul's primary karmic lesson. The sign occupied by the AK in the Navamsha is the Karakamsha. If benefic planets occupy the 12th from Karakamsha, Moksha (spiritual liberation) is assured. If Ketu occupies the 12th from Karakamsha, the soul achieves divine realization. If Saturn or Rahu aspects the Karakamsha, the native undergoes heavy worldly disillusionment before turning toward spiritual surrender.",
    conditions: {
      vargas: ["D9"],
      planets: ["Ketu", "Saturn", "Rahu"],
      keywords: ["atmakaraka", "karakamsha", "jaimini", "soul", "moksha", "12th house", "spiritual"],
    },
  },
  {
    id: "phala_001_viparita_rajayoga",
    tradition: "Parashari",
    sourceRef: "Phaladeepika Ch. 6",
    topic: "wealth",
    subTopic: "viparita_rajayoga",
    title: "Viparita Raja Yoga: Triumph Through Adversarial Collapse",
    chunkContent:
      "When Dusthana lords (6th, 8th, 12th) occupy only Dusthana houses (6th, 8th, 12th) without aspect or conjunction from benefic Kendra/Trikona lords: (1) Harsha Yoga (6th lord in 6th, 8th, or 12th) grants victory over enemies, health immunity, and fearlessness. (2) Sarala Yoga (8th lord in 6th, 8th, or 12th) confers unexpected wealth, longevity, and academic distinction. (3) Vimala Yoga (12th lord in 6th, 8th, or 12th) brings prudent expenditures, honorable conduct, and independent prosperity. Results manifest through the downfall or distress of rivals.",
    conditions: {
      houses: [6, 8, 12],
      keywords: ["viparita raja yoga", "harsha yoga", "sarala yoga", "vimala yoga", "dusthana", "phaladeepika", "wealth"],
    },
  },
  {
    id: "bhrigu_001_saturn_jupiter_conjunction",
    tradition: "Nadi",
    sourceRef: "Bhrigu Nandi Nadi Canon",
    topic: "career",
    subTopic: "saturn_jupiter_dharma_karma",
    title: "Dharma-Karma Conjunction: Saturn and Jupiter Planetary Interaction",
    chunkContent:
      "In Nadi astrology, Saturn is the Karma Karaka (worker, profession, service) and Jupiter is the Jiva Karaka (life force, divine grace, dharma). When Saturn and Jupiter are conjoined, in mutual trines (1-5-9), or in mutual aspect, the native attains the supreme Dharma-Karmadhipati yoga of life. Professional work aligns harmoniously with divine purpose, teaching, consulting, law, or institutional stewardship. The native may experience early delays, but from Age 32-36 onwards, their reputation and financial stability become unshakeable.",
    conditions: {
      planets: ["Saturn", "Jupiter"],
      keywords: ["saturn jupiter", "bhrigu nadi", "dharma karma", "jiva", "profession", "calling", "age 32", "age 36"],
    },
  },

  // ==========================================
  // SECTION 6: TIMING EVENTS VIA COMPOSITE & DOUBLE TRANSIT
  // ==========================================
  {
    id: "knrao_001_double_transit",
    tradition: "Modern",
    sourceRef: "Composite Predictive Timing Canon",
    topic: "general",
    subTopic: "double_transit_rule",
    title: "Double Transit Canon: Saturn and Jupiter Joint Validation for Manifestation",
    chunkContent:
      "No major life milestone—marriage, childbirth, career promotion, or property purchase—can materialize physically unless BOTH Saturn and Jupiter simultaneously sanction the relevant house or its lord by transit: (1) Saturn provides the karmic sanction (by conjunction or 3rd, 7th, 10th aspect). (2) Jupiter provides the divine blessing and fertile expansion (by conjunction or 5th, 7th, 9th aspect). When both grahas influence the 7th house/lord, marriage occurs; when both touch the 5th house/lord, progeny manifests; when both touch the 10th house/lord, career elevation crystallizes.",
    conditions: {
      planets: ["Saturn", "Jupiter"],
      keywords: ["double transit", "saturn jupiter transit", "composite timing", "marriage timing", "career timing", "event manifestation"],
    },
  },

  // ==========================================
  // SECTION 7: MEDHAJ & ADVANCED ESOTERIC SERIES
  // ==========================================
  {
    id: "medhaj_001_indu_lagna_wealth",
    tradition: "Divisional",
    sourceRef: "Indu Lagna Wealth Canon",
    topic: "wealth",
    subTopic: "indu_lagna_wealth_potency",
    title: "Indu Lagna Wealth Activation & Dhana Ray Calculation",
    chunkContent:
      "Indu Lagna is calculated by summing the planetary rays (Kala units) of the 9th lord from Lagna and the 9th lord from Moon, dividing by 12, and counting that remainder from the natal Moon sign. Benefics (Jupiter, Venus, Mercury) occupying or aspecting Indu Lagna without malefic affliction confer multi-millionaire status (Kotyadhipati). Even an exalted malefic in Indu Lagna gives massive sudden wealth at the cost of intense physical exertion.",
    conditions: {
      houses: [9, 2, 11],
      keywords: ["indu lagna", "wealth", "dhana yoga", "prosperity", "kotyadhipati", "rays", "financial"],
    },
  },
  {
    id: "medhaj_002_baadhaka_obstruction",
    tradition: "Parashari",
    sourceRef: "Baadhaka Sthana Canon",
    topic: "health",
    subTopic: "baadhaka_sickness_and_obstacles",
    title: "Baadhaka Sthana & Unexplained Karmic Impediments",
    chunkContent:
      "For Movable (Chara) ascendants (Aries, Cancer, Libra, Capricorn), the 11th house is Baadhaka (obstruction). For Fixed (Sthira) ascendants (Taurus, Leo, Scorpio, Aquarius), the 9th house is Baadhaka. For Dual (Dvisvabhava) ascendants (Gemini, Virgo, Sagittarius, Pisces), the 7th house is Baadhaka. The lord of the Baadhaka house or planets sitting in it trigger inexplicable delays, energetic stagnation, or misdiagnosed health issues during their dasha sub-periods. Remediation requires worshipping the presiding deity of the sign lord or performing Maha Mrityunjaya japa.",
    conditions: {
      houses: [11, 9, 7],
      keywords: ["baadhak", "baadhaka", "obstruction", "delays", "chara", "sthira", "dvisvabhava", "health obstacles"],
    },
  },
  {
    id: "medhaj_003_arudha_maya_vs_reality",
    tradition: "Jaimini",
    sourceRef: "Jaimini Arudha Pada Canon",
    topic: "general",
    subTopic: "arudha_lagna_maya",
    title: "Arudha Lagna (AL) vs Natal Lagna: Perception vs Reality",
    chunkContent:
      "Natal Lagna represents the true biological and psychological self; Arudha Lagna (AL) represents the Maya—how the world perceives the native's status, wealth, and persona. If AL has exalted benefics, society views the native as elite and successful, even if the native feels unfulfilled internally. Planetary transits across AL create visible shifts in public reputation. Planets in the 12th from AL indicate sources of expenditure and public detachment, while planets in the 11th from AL indicate public sources of financial gain.",
    conditions: {
      keywords: ["arudha lagna", "al", "maya", "perception", "public image", "reputation", "jaimini"],
    },
  },
  {
    id: "medhaj_004_mks_marana_karaka_sthana",
    tradition: "Parashari",
    sourceRef: "Marana Karaka Sthana Classical Canon",
    topic: "health",
    subTopic: "marana_karaka_sthana",
    title: "Marana Karaka Sthana (MKS): Planetary Death-like Torment Placements",
    chunkContent:
      "When a planet occupies its Marana Karaka Sthana (MKS), it feels like dying and cannot deliver its natural portfolio without tremendous struggle: Sun in 12th (loss of ego/identity); Moon in 8th (severe emotional depression, psychic vulnerability); Mars in 7th (warrior forced into partnership compromise, Kuja dosha); Mercury in 7th or 4th (intellect suppressed by domestic discord); Jupiter in 3rd (guru in the house of courage and combat); Venus in 6th (goddess of love in the battlefield of disease and litigation); Saturn in 1st (lord of delay and decay on the throne of vitality); Rahu in 9th (heretic undermining sacred dharma).",
    conditions: {
      houses: [1, 3, 4, 6, 7, 8, 9, 12],
      planets: ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu"],
      keywords: ["mks", "marana karaka sthana", "death like", "planet affliction", "torment", "weakness"],
    },
  },
  {
    id: "d10_001_lagna_lord_in_dashamsha",
    tradition: "Divisional",
    sourceRef: "Dashamsha Karma Field Canon",
    topic: "career",
    subTopic: "d1_lord_in_d10",
    title: "D1 Lagna Lord Placement in D10 (Dashamsha) & Career Trajectory",
    chunkContent:
      "The position of the D1 Lagna Lord in the D10 (Dashamsha) chart determines the native's actual workplace environment and public impact. If D1 Lagna Lord sits in the D10 Lagna, the native becomes an autonomous leader or entrepreneur. In the D10 4th house, work involves corporate headquarters, institutional infrastructure, or domestic peace. In the D10 6th house, career involves competitive problem-solving, corporate litigation, or daily client service. In the D10 10th house, professional eminence and high executive authority are assured. If debilitated in D10 without cancellation, the native experiences intense toil before attaining professional recognition.",
    conditions: {
      houses: [1, 4, 6, 10],
      vargas: ["D1", "D10"],
      keywords: ["dashamsha", "d10", "lagna lord", "career", "profession", "workplace", "leadership", "job"],
    },
  },
  {
    id: "rahu_001_kumbha_aquarius_expanse",
    tradition: "Nadi",
    sourceRef: "Aquarius Rahu Cosmic Expanse Canon",
    topic: "career",
    subTopic: "kumbha_aquarius_rahu",
    title: "Rahu in Kumbha (Aquarius): Technological Innovation & Unorthodox Mastery",
    chunkContent:
      "Aquarius is co-ruled by Saturn and Rahu. When Rahu occupies Aquarius, its restless energy channels into cutting-edge technology, artificial intelligence, mass networks, occult research, and global social reform. It breaks conventional family orthodoxies to pioneer unchartered territories. If aspected by Jupiter, this unorthodox drive becomes a blessing for humanity, elevating the native to visionary status.",
    conditions: {
      signs: [11],
      planets: ["Rahu"],
      keywords: ["rahu", "aquarius", "kumbha", "technology", "innovation", "networks", "unorthodox"],
    },
  },
  {
    id: "saturn_001_makara_kurma_discipline",
    tradition: "Nadi",
    sourceRef: "Capricorn Kurma Saturn Canon",
    topic: "career",
    subTopic: "makara_kurma_saturn",
    title: "Saturn in Makara (Capricorn): Kurma Avatar Resilience & Relentless Execution",
    chunkContent:
      "Capricorn represents the cosmic tortoise (Kurma Avatar) that supports the churning of the ocean of milk. When Saturn sits in its own sign of Capricorn, the native possesses immense endurance, emotional armor, and the ability to bear immense corporate or societal pressure without breaking. Results manifest slowly but build permanent empires that outlast flashy competitors.",
    conditions: {
      signs: [10],
      planets: ["Saturn"],
      keywords: ["saturn", "capricorn", "makara", "kurma", "tortoise", "endurance", "discipline", "empire"],
    },
  },

  // ==========================================
  // SECTION 8: PARASHARI FUNDAMENTALS, YOGAS & BHAVA CHALIT
  // ==========================================
  {
    id: "bphs_002_bhava_chalit_vs_rashi",
    tradition: "Parashari",
    sourceRef: "Sripati Paddhati & Bhava Phala Canon",
    topic: "general",
    subTopic: "bhava_chalit_vs_rashi",
    title: "D1 Rashi Sign vs Sripati Bhava Chalit House Shift Separation Law",
    chunkContent:
      "In Vedic delineation, the Rashi chart (D1) establishes sign lordships, exaltation/debilitation dignity, aspects, and yogas, while the Sripati Bhava Chalit chart determines which physical life-house receives the planet's event delivery. When a planet shifts backward or forward into an adjacent Chalit house, its sign ruler remains unchanged, but its practical results manifest in the Chalit Bhava. Planets within 3 degrees of a Bhava Sandhi cusp weaken in gross external manifestation while operating quietly.",
    conditions: {
      vargas: ["D1"],
      keywords: ["bhava chalit", "sripati", "sandhi", "house shift", "cusp", "whole sign", "rashi", "dignity"],
    },
  },
  {
    id: "bphs_003_neechabhanga_rajayoga",
    tradition: "Parashari",
    sourceRef: "Phaladeepika Ch. 7 & BPHS Ch. 49",
    topic: "general",
    subTopic: "neechabhanga_rajayoga",
    title: "Six Classical Conditions for Neechabhanga Rajayoga (Cancellation of Debilitation)",
    chunkContent:
      "A debilitated planet generates Neechabhanga Rajayoga (reversal into eminence after early adversity) when any of these conditions holds: (1) The lord of the debilitation sign is in a Kendra from Lagna or Moon; (2) The lord of the planet's exaltation sign is in a Kendra from Lagna or Moon; (3) The planet that would be exalted in that sign sits in a Kendra from Lagna or Moon; (4) The debilitated planet is conjoined with or aspected by its dispositor; (5) It attains exaltation or own sign in D9 Navamsha; (6) It is retrograde (Neecha-Vakri), reversing its inward polarity.",
    conditions: {
      vargas: ["D1", "D9"],
      keywords: ["neechabhanga", "debilitation", "cancellation", "rajayoga", "exaltation", "vakri", "retrograde"],
    },
  },
  {
    id: "bphs_004_parivartana_yoga",
    tradition: "Parashari",
    sourceRef: "Phaladeepika Ch. 6",
    topic: "general",
    subTopic: "parivartana_exchange",
    title: "Three Classes of Parivartana Yoga (Maha, Khala, and Dainya Exchange)",
    chunkContent:
      "When two house lords occupy each other's signs: (1) Maha Yoga (mutual exchange between Kendras, Trikonas, 2nd, or 11th houses) creates a commanding rise in status, wealth, and fortune. (2) Khala Yoga (3rd lord exchanging with 1st, 2nd, 4th, 5th, 7th, 9th, 10th, or 11th lords) yields fluctuating fortunes requiring sustained personal initiative. (3) Dainya Yoga (exchange involving 6th, 8th, or 12th lords) indicates obstacles, betrayal by subordinates, or turbulent karmic debts before maturity.",
    conditions: {
      houses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      keywords: ["parivartana", "exchange", "maha yoga", "khala yoga", "dainya yoga", "house lord"],
    },
  },
  {
    id: "bphs_005_kendradhipati_dosha",
    tradition: "Parashari",
    sourceRef: "Laghu Parashari & Jataka Chandrika",
    topic: "general",
    subTopic: "kendradhipati_dosha",
    title: "Kendradhipati Dosha & Functional Benefic vs Malefic Lordship Shifts",
    chunkContent:
      "Natural benefics (Jupiter, Venus, un-afflicted Mercury, waxing Moon) owning Kendra houses (4, 7, 10) lose pure auspiciousness via Kendradhipati Dosha unless they simultaneously own a Trikona (1, 5, 9) or sit in their own/exaltation sign without corrupting a Trikona lord. Natural malefics (Saturn, Mars, Sun) owning Kendras remain neutral or become potent Yogakarakas when ruling both a Kendra and a Trikona—such as Saturn for Taurus/Libra, Venus for Capricorn/Aquarius, and Mars for Cancer/Leo.",
    conditions: {
      houses: [1, 4, 5, 7, 9, 10],
      planets: ["Jupiter", "Venus", "Mercury", "Saturn", "Mars"],
      keywords: ["kendradhipati dosha", "yogakaraka", "functional benefic", "functional malefic", "laghu parashari"],
    },
  },
  {
    id: "bphs_006_bhavat_bhavam",
    tradition: "Parashari",
    sourceRef: "BPHS & B.V. Raman Analytical Method",
    topic: "general",
    subTopic: "bhavat_bhavam",
    title: "Bhavat Bhavam (House-to-House Mirroring) Validation Rule",
    chunkContent:
      "Every Bhava must be weighed alongside its Bhavat Bhavam (equal count forward): the 3rd from 3rd is the 5th (sustained initiative and writing); 4th from 4th is the 7th (settlements and partner home); 5th from 5th is the 9th (progeny fortune and wisdom); 6th from 6th is the 11th (debt recovery and gains through service); 7th from 7th is the 1st (self-reflection in marriage); 8th from 8th is the 3rd (longevity of vitality and crisis endurance); 9th from 9th is the 5th (past-life merit); 10th from 10th is the 7th (public commerce and business partnerships).",
    conditions: {
      houses: [1, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      keywords: ["bhavat bhavam", "mirror house", "5th from 5th", "10th from 10th", "raman"],
    },
  },
  {
    id: "bphs_007_combustion_immunity",
    tradition: "Parashari",
    sourceRef: "Uttara Kalamrita & Classical Astangata Rules",
    topic: "general",
    subTopic: "combustion_nuance",
    title: "Multi-Tier Planetary Combustion & Shastric Immunity Shields",
    chunkContent:
      "A planet close to the Sun loses external visibility (Astangata), yet combustion does not erase all strength: Venus and Saturn retain internal psychological potency; a retrograde combust planet acts defiantly; and a planet either exalted in D1 or separated cleanly from the Sun in D9 Navamsha enjoys Decoupled Immunity. Deep combustion within 3 degrees forces ego surrender, whereas wide combustion simply blends the graha's agenda with authority figures and father karma.",
    conditions: {
      planets: ["Sun", "Venus", "Saturn", "Mercury", "Mars", "Jupiter", "Moon"],
      vargas: ["D1", "D9"],
      keywords: ["combust", "combustion", "astangata", "sun", "d9 decoupled", "immunity"],
    },
  },
  {
    id: "bphs_008_neecha_vakri_inversion",
    tradition: "Parashari",
    sourceRef: "Uttara Kalamrita Ch. 2.6",
    topic: "general",
    subTopic: "neecha_vakri_uccha_vakri",
    title: "Neecha-Vakri (Debilitated Retrograde) & Uccha-Vakri Strength Inversion",
    chunkContent:
      "Per Uttara Kalamrita, a debilitated planet turning retrograde (Neecha-Vakri) swings toward exaltation-like high determination and late-life breakthrough, refusing defeat despite external setbacks. Conversely, an exalted planet turning retrograde (Uccha-Vakri) internalizes its pride and frequently delays outer manifestation until the native masters humility and revises strategy multiple times.",
    conditions: {
      keywords: ["neecha vakri", "uccha vakri", "retrograde", "uttara kalamrita", "exaltation", "debilitation"],
    },
  },
  {
    id: "bphs_009_baladi_jagradadi_avasthas",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 45 Planetary Avasthas",
    topic: "general",
    subTopic: "planetary_avasthas",
    title: "Baladi (Age States) & Jagradadi (Alertness) Avasthas for Result Capacity",
    chunkContent:
      "Degree position within a sign yields 5 Baladi Avasthas: Yuva (12-18 deg in odd, 12-18 deg in even) gives 100% fullness; Kumara (6-12 odd, 18-24 even) gives 50%; Bala (0-6 odd, 24-30 even) gives 25%; Vriddha (18-24 odd, 6-12 even) diminishes physical initiative; Mrita (24-30 odd, 0-6 even) struggles to deliver worldly tangibles. Combined with Jagradadi alertness (own/exalted = Jagrata 100%, friendly/neutral = Swapna 50%, inimical/debilitated = Sushupta 25%), effective capacity determines how strongly a Yoga materializes.",
    conditions: {
      keywords: ["avastha", "baladi", "yuva", "kumara", "mrita", "vriddha", "jagradadi", "potency"],
    },
  },
  {
    id: "bphs_010_shadbala_sthana_dig_kala",
    tradition: "Parashari",
    sourceRef: "Graha and Bhava Balas (B.V. Raman 1996)",
    topic: "general",
    subTopic: "shadbala_sixfold_strength",
    title: "Shadbala Six-Fold Quantitative Capacity & Dig Bala Directional Peak",
    chunkContent:
      "Shadbala sums Sthana, Dig, Kala, Cheshta, Naisargika, and Drik Balas in Virupas and Rupas against classical minimum thresholds (Sun 6.5R, Moon 6.0R, Mars 5.0R, Mercury 7.0R, Jupiter 6.5R, Venus 5.5R, Saturn 5.0R). Planets exceeding 100% quota deliver promises cleanly. Directional Strength (Dig Bala) peaks in 1st for Mercury/Jupiter, 4th for Moon/Venus, 7th for Saturn, and 10th for Sun/Mars.",
    conditions: {
      houses: [1, 4, 7, 10],
      planets: ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"],
      keywords: ["shadbala", "rupas", "virupas", "dig bala", "ishta phala", "kashta phala", "strength"],
    },
  },
  {
    id: "bphs_011_panchada_maitri",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 3 Compound Friendship",
    topic: "general",
    subTopic: "panchada_maitri",
    title: "Panchada Maitri (5-Fold Compound Relationship with Sign Dispositor)",
    chunkContent:
      "Combining permanent planetary friendship (Naisargika) with temporary 2/3/4/10/11/12 sign placement (Tatkalika) produces 5 grades with the sign dispositor: Adhi Mitra (Great Friend — smooth fulfillment), Mitra (Friend), Sama (Neutral), Shatru (Enemy — guarded support), and Adhi Shatru (Bitter Enemy — internal sabotage even inside an otherwise good house). Always check a planet's Panchada Maitri with its dispositor before predicting effortless success.",
    conditions: {
      keywords: ["panchada maitri", "compound relationship", "adhi mitra", "adhi shatru", "dispositor"],
    },
  },

  // ==========================================
  // SECTION 9: MARRIAGE, STRI JATAKA, D9 & RELATIONSHIPS
  // ==========================================
  {
    id: "mar_001_gender_karaka_stree_jataka",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 80 & Brihat Jataka Stri Jataka",
    topic: "marriage",
    subTopic: "gender_karaka_separation",
    title: "Gender-Calibrated Marriage Significators: Venus (Male) vs Jupiter (Female)",
    chunkContent:
      "Classical Jyotish separates primary marriage karakas strictly by gender: in a male horoscope, Venus governs wife, courtship, and marital affection alongside the 7th house and Upapada Lagna; in a female horoscope, Jupiter governs husband, dharmic protection, and marital respect alongside the 7th house and the 8th house (Mangalya Sthana / longevity of marriage tie). Treating Venus as the universal husband indicator in female charts violates Stri Jataka canon.",
    conditions: {
      houses: [7, 8],
      planets: ["Venus", "Jupiter"],
      keywords: ["female chart", "stri jataka", "husband", "wife", "jupiter", "venus", "mangalya sthana", "marriage"],
    },
  },
  {
    id: "mar_002_delay_vs_denial_d9",
    tradition: "Divisional",
    sourceRef: "Navamsha Marriage Filter & Vilamba Vivaha Canon",
    topic: "marriage",
    subTopic: "vilamba_vivaha_d9_lagna",
    title: "Vilamba Vivaha (Delay) vs Denial: Saturn, Ketu & Mars in D9 Navamsha Lagna",
    chunkContent:
      "Saturn, Ketu, or Mars occupying or aspecting the D9 Navamsha Lagna or 7th house generally creates Vilamba Vivaha (delayed marriage into ages 28-35 for maturity and karmic cleansing) rather than total denial—especially when the 7th lord is strong or Jupiter aspects the 7th axis. Actual denial requires simultaneous ruin of the D1 7th house, 7th lord, Karaka (Venus/Jupiter), Upapada Lagna, and D9 7th axis without benefic cancellation.",
    conditions: {
      houses: [1, 7],
      planets: ["Saturn", "Ketu", "Mars", "Jupiter"],
      vargas: ["D1", "D9"],
      keywords: ["delay", "denial", "vilamba vivaha", "saturn d9", "ketu d9", "marriage timing", "late marriage"],
    },
  },
  {
    id: "mar_003_manglik_bhanga_exceptions",
    tradition: "Parashari",
    sourceRef: "B.V. Raman Muhurta & Kuja Dosha Canon",
    topic: "marriage",
    subTopic: "kuja_dosha_cancellations",
    title: "Manglik (Kuja) Dosha Rules & Seven Classical Cancellations (Bhanga)",
    chunkContent:
      "Mars in houses 1, 2, 4, 7, 8, or 12 from Lagna, Moon, or Venus triggers Kuja Dosha sensitivity. However, classical exceptions cancel it when: (1) Mars occupies its own signs Aries/Scorpio or exaltation Capricorn; (2) Mars is in Aquarius in the 4th/8th or Leo/Sagittarius/Pisces ascendants (for Cancer/Leo Lagnas Mars is Yogakaraka); (3) Jupiter or strong Venus conjoins or aspects Mars; (4) Mars in house 2 falls in Gemini/Virgo; (5) Mars in house 12 falls in Taurus/Libra; (6) Mars sits in benefic Pushkara Navamsha; (7) Both partners carry matching Mars strength.",
    conditions: {
      houses: [1, 2, 4, 7, 8, 12],
      planets: ["Mars", "Jupiter", "Venus"],
      keywords: ["manglik", "kuja dosha", "bhanga", "cancellation", "mars", "marriage compatibility"],
    },
  },
  {
    id: "mar_004_upapada_lagna_sustenance",
    tradition: "Jaimini",
    sourceRef: "Jaimini Upadesha Sutras UL Sutras",
    topic: "marriage",
    subTopic: "upapada_lagna_2nd_8th",
    title: "Upapada Lagna (UL) & 2nd/8th From UL Marital Longevity Law",
    chunkContent:
      "Upapada Lagna (Arudha Pada of the 12th house) reveals spouse lineage, marriage ceremonies, and partnership durability. The 2nd house from UL governs sustenance and continuity of the union: benefics or own lords in the 2nd from UL stabilize marriage even during stormy D1 transits, whereas debilitated or heavily afflicted malefics in the 2nd or 8th from UL indicate separation fractures unless mitigated by fasting on the weekday of the UL lord.",
    conditions: {
      houses: [12, 2, 8],
      keywords: ["upapada lagna", "ul", "2nd from ul", "8th from ul", "divorce", "sustenance", "jaimini"],
    },
  },
  {
    id: "mar_005_seventh_lord_placements",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 18 & Phaladeepika",
    topic: "marriage",
    subTopic: "seventh_lord_in_houses",
    title: "7th Lord in Key Houses: Partner Background, Love Union & Foreign Connection",
    chunkContent:
      "7th lord in 1st/7th/10th favors prominent, career-active partners; in 5th indicates romantic courtship, creative chemistry, or Purva Punya bond; in 9th brings an ethical, educated, or long-distance/foreign mentor-like spouse; in 11th grants social network introduction and multiple income gains after marriage; in 6th/8th/12th demands patience with in-laws, health imbalances, relocation abroad, or independent personal space to avoid resentment.",
    conditions: {
      houses: [1, 5, 6, 7, 8, 9, 10, 11, 12],
      keywords: ["7th lord", "spouse", "love marriage", "foreign spouse", "in-laws", "partner"],
    },
  },
  {
    id: "mar_006_d9_spouse_complexion_archetype",
    tradition: "Divisional",
    sourceRef: "Classical Spouse Physique & D9 7th Synthesis",
    topic: "marriage",
    subTopic: "spouse_appearance_direction",
    title: "Spouse Physical Appearance, Temperament & Meeting Direction Markers",
    chunkContent:
      "Spouse temperament and appearance blend the D1 7th house occupants, 7th lord sign/element, D9 7th house, and Darakaraka: fiery Aries/Leo/Sagittarius emphasize athletic radiance and leadership; earthy Taurus/Virgo/Capricorn emphasize composed stature and practical stability; airy Gemini/Libra/Aquarius emphasize youthful agility and communicative poise; watery Cancer/Scorpio/Pisces emphasize expressive eyes and emotional depth. Meeting direction derives from the strongest among 7th sign, 7th lord sign, and D9 7th sign.",
    conditions: {
      houses: [7],
      vargas: ["D1", "D9"],
      keywords: ["spouse appearance", "complexion", "direction", "darakaraka", "temperament", "7th sign"],
    },
  },
  {
    id: "mar_007_vivah_saham_brighu_bindu",
    tradition: "Nadi",
    sourceRef: "Tajika Nilakanthi & Bhrigu Nandi Nadi",
    topic: "marriage",
    subTopic: "vivah_saham_bhrigu_bindu",
    title: "Vivah Saham & Bhrigu Bindu Destiny Transit Triggers for Marriage",
    chunkContent:
      "Vivah Saham (7th cusp + Venus - Saturn for day birth, reversed for night birth) pinpoints the exact degree of legal union, while Bhrigu Bindu (exact midpoint between Moon and Rahu) marks sudden destiny events. When transit Jupiter, Venus, or the active Mahadasha lord crosses or trines Vivah Saham or Bhrigu Bindu—simultaneously with Double Transit on the 7th axis—marriage proposals crystallize rapidly.",
    conditions: {
      planets: ["Jupiter", "Venus", "Saturn", "Moon", "Rahu"],
      keywords: ["vivah saham", "bhrigu bindu", "marriage timing", "transit jupiter", "destiny point"],
    },
  },
  {
    id: "mar_008_gandharva_love_vs_arranged",
    tradition: "Parashari",
    sourceRef: "Stri Jataka & Modern Nadi Relationship Canon",
    topic: "marriage",
    subTopic: "love_vs_arranged_indicators",
    title: "Love Marriage (5th-7th-9th-11th Links) vs Conventional Arranged Union",
    chunkContent:
      "Love marriage (Gandharva Vivaha) is strongly indicated when the 5th lord and 7th lord exchange signs, conjoin, or aspect each other, when Venus-Rahu or Moon-Mars/Venus influence the 1st/5th/7th/11th axis, or when Darakaraka sits in the 5th/11th with benefic links. Jupiter dominating the 2nd, 7th, and Upapada 2nd preserves traditional family consent even in a love-chosen union.",
    conditions: {
      houses: [1, 2, 5, 7, 9, 11],
      planets: ["Venus", "Mars", "Rahu", "Moon", "Jupiter"],
      keywords: ["love marriage", "arranged marriage", "gandharva vivaha", "5th lord", "7th lord", "rahu venus"],
    },
  },
  {
    id: "mar_009_matchmaking_ashtakoota_limits",
    tradition: "Parashari",
    sourceRef: "Classical Kundli Milan & Brihat Samhita",
    topic: "marriage",
    subTopic: "ashtakoota_nadi_bhakoot_exceptions",
    title: "Kundli Milan Beyond 36-Guna Points: Nadi, Bhakoot, Rajju & UL Cross-Check",
    chunkContent:
      "Ashtakoota score above 18/36 is merely a preliminary mental-moon filter and never overrides D9 Navamsha health or individual longevity of the 7th/8th houses. Nadi Dosha cancels if both share the same Rashi with different Nakshatras or different Rashis with the same Nakshatra, or if Rashi lords are natural friends (Jupiter/Venus/Mercury). Bhakoot Dosha cancels when Moon sign lords are mutual friends or share equal ownership. Always cross-verify partner Upapada Lagna against the native's Lagna and Moon.",
    conditions: {
      houses: [7, 8],
      vargas: ["D1", "D9"],
      keywords: ["matchmaking", "kundli milan", "guna", "nadi dosha", "bhakoot", "rajju", "vedha", "ashtakoota"],
    },
  },
  {
    id: "mar_010_d30_trimsamsha_temperament",
    tradition: "Divisional",
    sourceRef: "Brihat Parashara Hora Shastra D30 Trimsamsha",
    topic: "marriage",
    subTopic: "d30_trimsamsha_integrity",
    title: "D30 Trimsamsha & Character Resilience Under Relational Stress",
    chunkContent:
      "Trimsamsha (D30) maps sub-conscious vulnerabilities, moral boundaries, and latent crises in female and male horoscopes alike. Benefic Jupiter or Venus influencing D30 Lagna/7th protects fidelity and ethical restraint; unafflicted Mars or Sun Trimsamshas indicate passionate independence requiring mutual respect, whereas harsh Saturn-Rahu/Mercury blends in D30 dusthanas warn against miscommunication, gossip, or hasty emotional decisions during afflicted dashas.",
    conditions: {
      vargas: ["D30", "D9"],
      keywords: ["trimsamsha", "d30", "character", "stri jataka", "crises", "fidelity", "temperament"],
    },
  },
  {
    id: "mar_011_triple_dasha_marriage",
    tradition: "Modern",
    sourceRef: "K.N. Rao 3-Tier Marital Timing Architecture",
    topic: "marriage",
    subTopic: "dual_dasha_double_transit",
    title: "Three-Tier Marriage Timing Filter: Natal Promise + Dual Dasha + Double Transit",
    chunkContent:
      "Authentic marital timing requires three synchronous tiers: Tier 1 confirms natal promise (7th lord, D9 7th lord, UL); Tier 2 requires concurrent activation of both Vimshottari (MD/AD/PD lord connected to 1/5/7/9/11 or UL/Venus/Jupiter) AND Jaimini Chara Dasha (sign dasha aspecting DK, 7th, or UL—or Yogini Dasha lord); Tier 3 demands Jupiter and Saturn in transit jointly activating the 1/7 axis, 7th lord, or Navamsha 7th.",
    conditions: {
      houses: [1, 5, 7, 9, 11],
      planets: ["Jupiter", "Saturn", "Venus"],
      dashas: ["Vimshottari", "Chara", "Yogini"],
      keywords: ["marriage timing", "dual dasha", "chara dasha", "yogini dasha", "3-tier", "darakaraka"],
    },
  },

  // ==========================================
  // SECTION 10: CAREER, WEALTH, BUSINESS, D10 & SPECULATION
  // ==========================================
  {
    id: "car_001_job_vs_business_6_7_10",
    tradition: "Parashari",
    sourceRef: "Job vs Business & SAV Career Principles",
    topic: "career",
    subTopic: "service_vs_entrepreneurship",
    title: "Job (6th House) vs Business (7th House & 10th-3rd Links) Matrix",
    chunkContent:
      "To adjudicate employment vs entrepreneurship: (1) Compare Shadbala and SAV points of the 6th house (structured service, salary, corporate hierarchy) vs the 7th house (independent trade, clients, partnerships). (2) 10th lord in 6th favors steady service, healthcare, consulting, or law; 10th lord in 3rd or conjoined with 3rd/11th lord favors media, self-owned agency, and enterprise. (3) If SAV of House 11 exceeds House 10, returns surpass daily labor; if House 12 exceeds House 11, curb overhead and leaks before expanding.",
    conditions: {
      houses: [3, 6, 7, 10, 11, 12],
      keywords: ["job", "business", "service", "entrepreneur", "6th house", "7th house", "10th lord", "career"],
    },
  },
  {
    id: "car_002_hemisphere_left_right",
    tradition: "Parashari",
    sourceRef: "Holistic Horoscope Hemisphere Rule",
    topic: "career",
    subTopic: "left_right_hemisphere_career",
    title: "Eastern (Self-Made H10-H3) vs Western (Collaborative H4-H9) Chart Balance",
    chunkContent:
      "Planets clustered in the Eastern/Left half of the chart (Houses 10, 11, 12, 1, 2, 3) indicate a self-made initiator who builds ventures through personal willpower and solitary execution. Planets clustered in the Western/Right half (Houses 4, 5, 6, 7, 8, 9) thrive through strategic partnerships, institutional ecosystems, advisory alliances, and public-facing collaboration.",
    conditions: {
      houses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      keywords: ["hemisphere", "self-made", "partnership", "left half", "right half", "entrepreneur"],
    },
  },
  {
    id: "car_003_d10_dashamsha_pillars",
    tradition: "Divisional",
    sourceRef: "Dashamsha Classical Synthesis",
    topic: "career",
    subTopic: "d10_dasamsa_pillars",
    title: "D-10 Dashamsha Core Pillars: D10 Lagna, 10th Lord, 6th Service & 9th Support",
    chunkContent:
      "In D-10 Dashamsha: the D10 Lagna lord defines intrinsic work ethic and ambition; the D1 10th lord's placement in D10 reveals true professional stature (highest in D10 1, 5, 9, 10, 11; research/strategy in 8; MNC/overseas in 12; intense competition in 6). Planets occupying the D10 10th house color exact daily duties—Mercury brings analytics/trade, Mars brings engineering/operations, Jupiter brings counsel/leadership, Venus brings design/finance, Saturn brings systems/scale.",
    conditions: {
      houses: [1, 5, 6, 8, 9, 10, 11, 12],
      vargas: ["D1", "D10"],
      keywords: ["d10", "dashamsha", "promotion", "executive", "mnc", "overseas", "10th lord"],
    },
  },
  {
    id: "car_004_amatyakaraka_bnn_saturn",
    tradition: "Jaimini",
    sourceRef: "Jaimini AmK & Bhrigu Nandi Nadi Karma Sutras",
    topic: "career",
    subTopic: "amatyakaraka_saturn_karma",
    title: "Amatyakaraka (AmK) & Nadi Saturn Karma Vector for Vocation Selection",
    chunkContent:
      "The second-highest degree planet is Amatyakaraka (AmK), symbolizing prime ministerial capability and livelihood skills. Combine AmK's sign, Nakshatra, and D10 placement with Bhrigu Nandi Nadi Saturn rules: planets conjunct, in trines (1/5/9), or 2nd/12th from natal Saturn define hands-on daily craft (Saturn-Mercury: software, data, accounting, commerce; Saturn-Jupiter: education, law, finance; Saturn-Mars: engineering, surgery, real estate; Saturn-Rahu: AI, foreign trade, unconventional scale).",
    conditions: {
      planets: ["Saturn", "Mercury", "Jupiter", "Mars", "Rahu"],
      vargas: ["D1", "D10"],
      keywords: ["amatyakaraka", "amk", "bnn saturn", "vocation", "skill", "career selection", "craft"],
    },
  },
  {
    id: "car_005_speculation_trading_5_8_11",
    tradition: "Parashari",
    sourceRef: "Dhana & Speculation Classics (Phaladeepika & Saravali)",
    topic: "wealth",
    subTopic: "speculation_stock_trading",
    title: "Speculation, Trading & Quantitative Markets: 5th, 8th, 11th & Mercury-Rahu Gate",
    chunkContent:
      "Short-term trading, derivatives, and algorithmic markets depend on the 5th house (speculative judgment), 8th house (other people's capital, volatility, sudden gains/losses), 11th house (realized profit), Mercury (quantitative execution), and Rahu (risk leverage). Strong 2nd/5th/11th Dhana Yogas with Mercury > 28 SAV and favorable Dasha allow disciplined trading; afflicted 5th/8th/Rahu-Moon under weak Mahadasha causes over-leveraged losses and emotional whipsaws, favoring long-term systematic wealth over intraday risk.",
    conditions: {
      houses: [2, 5, 8, 11],
      planets: ["Mercury", "Rahu", "Moon", "Jupiter"],
      keywords: ["trading", "stock market", "speculation", "investment", "algorithmic", "5th house", "8th house", "11th house"],
    },
  },
  {
    id: "car_006_dhana_yogas_2_5_9_11",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 41 Dhana Yogas",
    topic: "wealth",
    subTopic: "classical_dhana_yogas",
    title: "Classical Dhana Yogas: Interlinks of Lords 1, 2, 5, 9, and 11",
    chunkContent:
      "Sustainable wealth crystallizes when lords of houses 2 (accumulated assets), 5 (investment intelligence), 9 (fortune), and 11 (recurring gains) mutually aspect, exchange signs, or conjoin—especially when involving the Lagna lord and verified by Indu Lagna and >28 SAV bindus in the 2nd and 11th houses. When the 11th lord sits in a Dusthana or 2nd lord is heavily combust/debilitated without cancellation, capital accumulation lags behind earning effort.",
    conditions: {
      houses: [1, 2, 5, 9, 11],
      keywords: ["dhana yoga", "wealth", "2nd lord", "11th lord", "prosperity", "finance", "income"],
    },
  },
  {
    id: "car_007_foreign_career_settlement",
    tradition: "Parashari",
    sourceRef: "Foreign Travel, D4 Chaturthamsha & D10 Integration",
    topic: "career",
    subTopic: "foreign_career_mnc",
    title: "Foreign Career, Global MNCs & Overseas Settlement Combinations (9th/12th/Rahu/D4)",
    chunkContent:
      "Overseas employment or relocation strengthens when: lords of 4th, 9th, or 10th connect with the 12th or 9th houses; Rahu influences the Lagna, 4th, 9th, 10th, or 12th; movable signs (Aries, Cancer, Libra, Capricorn) dominate Lagna/4th/9th; and the D4 Chaturthamsha (residence & fortune) Lagna/4th lord sits in movable or 12th/9th positions. Running the Dasha of the 9th lord, 12th lord, or Rahu triggers cross-border career leaps.",
    conditions: {
      houses: [4, 9, 10, 12],
      planets: ["Rahu", "Moon"],
      vargas: ["D1", "D4", "D10"],
      keywords: ["foreign", "abroad", "overseas", "mnc", "relocation", "12th house", "d4", "settlement"],
    },
  },
  {
    id: "car_008_sun_authority_promotions",
    tradition: "Parashari",
    sourceRef: "Jataka Parijata & BPHS Royal Authority Rules",
    topic: "career",
    subTopic: "government_executive_promotions",
    title: "Sun in Kendras/Upachayas, 10th Lord Strength & Executive Promotions",
    chunkContent:
      "Promotions and sovereign administrative authority unlock when Sun occupies a Kendra (1, 4, 7, 10) or Upachaya (3, 6, 10, 11) with Jupiter's benefic aspect, accompanied by an unblemished 10th house and Jupiter-Saturn Double Transit activating the natal 10th house, 10th lord, or D10 10th lord. If the active Mahadasha/Antardasha lord holds >=5 BAV bindus in its own or 10th-from-lord sign, promotions convert directly into lasting rank.",
    conditions: {
      houses: [1, 3, 4, 6, 7, 10, 11],
      planets: ["Sun", "Jupiter", "Saturn"],
      vargas: ["D1", "D10"],
      keywords: ["promotion", "government", "authority", "sun", "upachaya", "double transit", "rank"],
    },
  },
  {
    id: "car_009_real_estate_d4_mars_bav",
    tradition: "Parashari",
    sourceRef: "BPHS D4 Chaturthamsha & BAV Plot Direction Canon",
    topic: "wealth",
    subTopic: "property_plot_real_estate",
    title: "Real Estate, Property & Best Direction to Buy Land (Lagna BAV 49 + D4 + Mars)",
    chunkContent:
      "Property acquisition depends on the 4th house (real estate), Mars (land Karaka), D4 Chaturthamsha Lagna/4th lord, and the 49-bindu Lagna Bhinnashtakavarga split across 4 directions: Fire signs (Aries/Leo/Sagittarius -> East), Earth signs (Taurus/Virgo/Capricorn -> South), Air signs (Gemini/Libra/Aquarius -> West), Water signs (Cancer/Scorpio/Pisces -> North). Whichever direction holds the highest total Lagna BAV bindus is the optimal compass direction for buying land or home.",
    conditions: {
      houses: [4],
      planets: ["Mars"],
      vargas: ["D1", "D4"],
      keywords: ["plot", "land", "property", "real estate", "direction to buy plot", "lagna bav", "d4", "4th house"],
    },
  },
  {
    id: "car_010_d4_chaturthamsha_residence",
    tradition: "Divisional",
    sourceRef: "Parashari D4 Chaturthamsha Sukha Canon",
    topic: "wealth",
    subTopic: "d4_home_assets_fortune",
    title: "D-4 Chaturthamsha for Home Comfort, Inherited Assets & Fixed Wealth",
    chunkContent:
      "The 4th division (D-4, Chaturthamsha) isolates fixed assets, domestic peace, vehicles, and ancestral home stability. When the D1 4th lord sits in a Kendra or Trikona of D4 with Jupiter/Venus support, the native enjoys tranquil property ownership and smooth real estate gains; when the D4 4th axis is afflicted by Mars-Saturn-Rahu without benefic aspect, property documentation demands extra legal due diligence before purchase.",
    conditions: {
      houses: [4],
      vargas: ["D4"],
      keywords: ["d4", "chaturthamsha", "home", "vehicle", "property", "real estate", "domestic peace"],
    },
  },

  // ==========================================
  // SECTION 11: EDUCATION, PROGENY, D7 & D24
  // ==========================================
  {
    id: "edu_001_tripartite_4_5_9_d24",
    tradition: "Divisional",
    sourceRef: "K.N. Rao & Naval Singh Education Canon",
    topic: "education",
    subTopic: "d24_siddhamsa_vidya",
    title: "Education & Academic Streams: 4th/5th/9th Houses & D-24 Siddhamsa",
    chunkContent:
      "Formal education integrates the 4th house (schooling & degrees), 5th house (analytical intellect), 9th house (higher research), Mercury (logic/stem), Jupiter (wisdom/law/teaching), and D-24 Siddhamsa. Mercury-Mars/Rahu favor engineering, data science, and algorithmic systems; Jupiter-Mercury favor law, finance, and scholarship; Venus-Moon favor design, media, and humanities. Strong 5th/9th lords without 8th/12th/Rahu disruption ensure continuous academic completion.",
    conditions: {
      houses: [4, 5, 9],
      planets: ["Mercury", "Jupiter", "Venus"],
      vargas: ["D1", "D24"],
      keywords: ["education", "d24", "siddhamsa", "degree", "exam", "4th house", "5th house", "9th house"],
    },
  },
  {
    id: "edu_002_vidhya_bhanga_recovery",
    tradition: "Modern",
    sourceRef: "Education Interruption & Self-Taught Mastery Rules",
    topic: "education",
    subTopic: "vidhya_bhanga_breaks",
    title: "Vidhya Bhanga (Study Interruptions) & Non-Degree Skill Pathways",
    chunkContent:
      "Affliction to the 4th house/lord by Rahu, Ketu, Saturn, or 6th/8th/12th lords during educational Dashas produces Vidhya Bhanga—a change of stream, gap year, or divergence between formal degree and true career. If Mercury or 5th/3rd house remains strong despite a challenged 4th house, the native excels through hands-on workshops, self-taught technical mastery, or applied entrepreneurial learning outside rigid classrooms.",
    conditions: {
      houses: [3, 4, 5, 6, 8, 12],
      planets: ["Rahu", "Ketu", "Saturn", "Mercury"],
      vargas: ["D1", "D24"],
      keywords: ["vidhya bhanga", "education break", "dropout", "stream change", "self taught"],
    },
  },
  {
    id: "prog_001_beeja_kshetra_sphuta",
    tradition: "Parashari",
    sourceRef: "BPHS & Phaladeepika Santana Canon",
    topic: "progeny",
    subTopic: "beeja_kshetra_sphuta",
    title: "Beeja Sphuta (Male Virility) & Kshetra Sphuta (Female Fecundity) Verification",
    chunkContent:
      "Before timing childbirth, evaluate biological/energetic vitality using Sphutas: in male charts compute Beeja Sphuta (Sun + Venus + Jupiter) and confirm odd signs or benefic/strong Navamsha; in female charts compute Kshetra Sphuta (Moon + Mars + Jupiter) and confirm even signs or strong Navamsha. If Sphuta falls in benefic Navamshas aspected by Jupiter, natural conception prospects are strong; malefic affliction suggests medical prudence and patience.",
    conditions: {
      houses: [5, 9],
      planets: ["Jupiter", "Sun", "Venus", "Moon", "Mars"],
      vargas: ["D1", "D9", "D7"],
      keywords: ["progeny", "children", "beeja sphuta", "kshetra sphuta", "fertility", "pregnancy", "conception"],
    },
  },
  {
    id: "prog_002_d7_manduka_gati",
    tradition: "Divisional",
    sourceRef: "Pt. Sanjay Rath & Classical Saptamsha D-7 Rules",
    topic: "progeny",
    subTopic: "d7_saptamsha_manduka_gati",
    title: "D-7 Saptamsha Manduka Gati (Frog-Leap) Child-by-Child Sequencing",
    chunkContent:
      "In the Saptamsha (D-7) chart, count pregnancies clockwise in Odd D-7 Lagnas (1st child from 5th, 2nd from 7th, 3rd from 9th, 4th from 11th) and counter-clockwise in Even D-7 Lagnas (1st child from 9th, 2nd from 7th, 3rd from 5th, 4th from 3rd). Each child's bond, vitality, and gender propensity are weighed from that sequential D-7 bhava's sign, lord placement, and aspects. Saturn-Mercury together in D-7 trines signals delay or adoption (Dutta Putra), pacified via Santana Gopala mantra.",
    conditions: {
      houses: [5, 7, 9, 11],
      planets: ["Jupiter", "Mercury", "Saturn"],
      vargas: ["D7"],
      keywords: ["d7", "saptamsha", "manduka gati", "first child", "second child", "santana gopala", "adoption"],
    },
  },
  {
    id: "prog_003_bphs_karmic_curses_shapa",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 83 Purva Janma Shapa",
    topic: "progeny",
    subTopic: "karmic_curses_progeny",
    title: "BPHS Ch. 83 Karmic Curses (Sarpa, Pitru, Matru, Bhratru Shapa) & Shanti Protocols",
    chunkContent:
      "BPHS Ch. 83 identifies ancestral karmic blocks impacting the 5th house of progeny and blessings: Sarpa Shapa (Rahu in 5th aspected by Mars or 5th lord conjoined Rahu), Pitru Shapa (debilitated Sun with Saturn/malefics impacting 5th/9th), Matru Shapa (afflicted Moon/4th lord), and Bhratru/Matula Shapa. Each curse softens cleanly through prescribed Shastric Shanti: Nagapratishtha & Rahu dana for Sarpa Shapa; Pitru Tarpan/Pinda Dana for Pitru Shapa; Devi/milk charity for Matru Shapa; Harivamsha & Santana Gopala recitation.",
    conditions: {
      houses: [4, 5, 9],
      planets: ["Rahu", "Sun", "Moon", "Saturn", "Mars"],
      keywords: ["shapa", "curse", "sarpa shapa", "pitru shapa", "matru shapa", "bphs 83", "progeny remedy"],
    },
  },
  {
    id: "prog_004_adhana_conception_gestation",
    tradition: "Parashari",
    sourceRef: "Brihat Jataka Ch. 4 Nisheka Lagna",
    topic: "progeny",
    subTopic: "adhana_conception_epoch",
    title: "Adhana Kundali (Conception Epoch) & 10-Month Foetal Protection (Garbha Raksha)",
    chunkContent:
      "Tracing ~266-280 days back from birth according to classical lunar dwadasamsa/Moon-Lagnesha exchange yields the Adhana Kundali (Conception Chart). Each month from 1st (Venus) to 10th (Saturn) maps organogenesis under planetary rulership. Strong Jupiter and Moon supporting the Adhana Lagna ensure Garbha Raksha (foetal safety), while close correspondences between Adhana Moon/Lagna and Janma Lagna serve as classical birth-time cross-checks.",
    conditions: {
      houses: [1, 5, 8],
      planets: ["Moon", "Jupiter", "Venus", "Saturn"],
      keywords: ["adhana", "conception", "gestation", "garbha raksha", "nisheka", "pregnancy"],
    },
  },

  // ==========================================
  // SECTION 12: ASHTAKAVARGA MASTERY (BVB, KAUSHIK, GOEL, PATEL)
  // ==========================================
  {
    id: "av_001_sav_337_standard",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 66 & Classical 337 Bindu Standard",
    topic: "ashtakavarga",
    subTopic: "sav_337_conservation",
    title: "Strict 337 SAV Bindu Standard (7 Classical Planets) vs 49 Lagna BAV",
    chunkContent:
      "Classical Sarvashtakavarga sums the 7 classical grahas (Sun 48, Moon 49, Mars 39, Mercury 54, Jupiter 56, Venus 52, Saturn 39) to an invariant total of 337 Bindus across 12 signs; Lagna's 49 Bindus are analyzed separately as Lagna BAV. Houses with >=30 SAV bindus exhibit strong capacity, 28 is balanced threshold, and <25 indicate austerity or reduced support—except Dusthanas (6, 8, 12) where restrained bindus often protect from excessive crisis.",
    conditions: {
      keywords: ["ashtakavarga", "sav", "337", "bindu", "bindus", "lagna bav", "49", "bhinnashtakavarga"],
    },
  },
  {
    id: "av_002_kendra_trikona_balance_nehru",
    tradition: "Modern",
    sourceRef: "Bharatiya Vidya Bhavan Predictive Ashtakavarga",
    topic: "ashtakavarga",
    subTopic: "kendra_trikona_lagna_resilience",
    title: "Kendra-Trikona SAV Balance & Lagna BAV Health vs H8 Resilience Rule",
    chunkContent:
      "Summing SAV in Kendras+Trikonas (H1,4,5,7,9,10) vs remaining houses (H2,3,6,8,11,12) defines effort vs grace: Kendra-Trikona dominance supports effortless leadership and autonomy, whereas remaining-house dominance requires disciplined struggle for gains. Lagna BAV in House 1 (max 8) measures bodily freedom and self-command (Nehru personal freedom rule), and comparing SAV/BAV of Lagna vs 8th house checks resilience against chronic strain.",
    conditions: {
      houses: [1, 4, 5, 7, 8, 9, 10],
      keywords: ["kendra trikona", "lagna resilience", "8th house sav", "freedom", "bindu"],
    },
  },
  {
    id: "av_003_bindu_shunya_zero_alerts",
    tradition: "Modern",
    sourceRef: "BVB Predictive Ashtakavarga Zero-Point Law",
    topic: "ashtakavarga",
    subTopic: "zero_bindu_alerts",
    title: "Bindu-Shunya (0-Point BAV Signs) Vulnerability & Transit Collision Guard",
    chunkContent:
      "Any sign holding 0 Bindus in a planet's Bhinnashtakavarga (BAV) is Bindu-Shunya for that graha. Whenever that planet itself transits its 0-bindu sign—or activates during its Dasha—acute frustration, delay, or lack of support surfaces in that house's affairs. Remediating the planet in its peak-bindu sign/direction cushions Bindu-Shunya periods.",
    conditions: {
      keywords: ["0 bindu", "zero point", "bindu shunya", "bav", "transit crisis"],
    },
  },
  {
    id: "av_004_bav_dasha_three_pillars",
    tradition: "Modern",
    sourceRef: "BVB BAV Dasha Verification",
    topic: "ashtakavarga",
    subTopic: "bav_dasha_delivery",
    title: "Three-Pillar BAV Dasha Filter & Node Dispositor Substitution",
    chunkContent:
      "To gauge whether a running Mahadasha or Antardasha delivers wealth and career rise, score 3 pillars (out of 8 each, threshold >=4-5): (1) Planet's BAV in its natal sign; (2) Average BAV in houses it owns; (3) BAV in the 10th house from the Dasha planet alongside H10 from Lagna. For Rahu or Ketu Dashas, substitute their sign dispositor's BAV tables cleanly.",
    conditions: {
      houses: [10],
      planets: ["Rahu", "Ketu"],
      dashas: ["Vimshottari"],
      keywords: ["bav dasha", "mahadasha", "antardasha", "rahu dispositor", "delivery tier"],
    },
  },
  {
    id: "av_005_personal_muhurta_kakshya",
    tradition: "Parashari",
    sourceRef: "Ashtakavarga Transit & Kakshya (3°45') Micro-Timing",
    topic: "muhurta",
    subTopic: "kakshya_bav_muhurta",
    title: "Kakshya (3°45' Micro-Lords) & Personal BAV Muhurta Selection (>=5 Moon Bindus)",
    chunkContent:
      "Each 30-degree sign splits into 8 Kakshyas of 3°45', ruled sequentially from 0° to 30° by Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon, and Lagna. A transit planet delivers sudden visible results only when crossing a sign with >=4 BAV bindus AND occupying a specific Kakshya whose ruler actually contributed a Bindu (1) in its Prastara. For personal daily Muhurta, select days when transit Moon occupies a sign holding >=5 Moon BAV bindus and favorable SAV.",
    conditions: {
      planets: ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"],
      keywords: ["kakshya", "prastara", "personal muhurta", "moon bav", "3 45", "bindu 1"],
    },
  },
  {
    id: "av_006_four_khandas_character",
    tradition: "Modern",
    sourceRef: "Ashtakavarga Secrets 4 Khandas & 7 SAV Pairings",
    topic: "ashtakavarga",
    subTopic: "four_khandas_save_pairings",
    title: "Four Character Khandas (Bandhu, Sevaka, Poshaka, Ghataka) & 7 SAV Pairings",
    chunkContent:
      "Grouping houses into 4 triplicities totaling 337 (average 84.25 per Khanda): Bandhu Khanda (H1+5+9: dignity & lineage), Sevaka Khanda (H2+6+10: work & wealth generation), Poshaka Khanda (H3+7+11: enterprise, commerce, gains), and Ghataka Khanda (H4+8+12: inner endurance & transformations). Alongside 7 paired comparisons (e.g., H11 > H10, H10 > H9, H11 > H12, H6 > H7 vs H7 > H6), this reveals where life effort flows naturally vs leaks.",
    conditions: {
      houses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      keywords: ["khandas", "bandhu", "sevaka", "poshaka", "ghataka", "84.25", "sav pairings"],
    },
  },
  {
    id: "av_007_prastara_sun_moon_mars_jup_merc",
    tradition: "Modern",
    sourceRef: "Ashtakavarga Secrets Graha Rules",
    topic: "ashtakavarga",
    subTopic: "prastara_planetary_secrets",
    title: "Graha BAV Secrets: Sun Immunity, Moon 6+, OF vs FROM Property/Progeny, Mercury Speech",
    chunkContent:
      "Prastara diagnostics unlock hidden planetary verdicts: (1) Signs with <4 Sun BAV bindus mark low physical/immune resilience when Sun transits them. (2) Houses/partners matching signs with >=6 Moon BAV harmonize emotions. (3) Compare Mars's own BAV (OF property) vs Mars's BAV in 4th from Mars (FROM property happiness), and Jupiter's own BAV (OF children) vs 5th from Jupiter (FROM children happiness). (4) Mercury BAV in 2nd house gauges persuasive eloquence; cultivate non-contributing planets via Seva.",
    conditions: {
      houses: [2, 4, 5],
      planets: ["Sun", "Moon", "Mars", "Jupiter", "Mercury"],
      keywords: ["sun immunity", "of vs from", "mercury speech", "moon bav", "mars property", "jupiter progeny"],
    },
  },
  {
    id: "av_008_rotated_bav_sade_sati_shodhya",
    tradition: "Modern",
    sourceRef: "Ashtakavarga Secrets Rotated BAV & Shodhya Pinda",
    topic: "ashtakavarga",
    subTopic: "rotated_bav_shodhya_pinda",
    title: "Rotated BAV Dasha (>24 Literal Bindus), Sade Sati Moon BAV & Shodhya Pinda Mod-27",
    chunkContent:
      "Rotating a Dasha lord's own BAV chart to make its natal sign the temporary ascendant tests Kendra+Trikona bindus from that planet against a threshold >24 to judge smooth rise vs exertion. To evaluate Shani Sade Sati without fear-mongering, inspect Moon's BAV bindus in the 12th, 1st, and 2nd signs from Moon (out of 24 total): >=15 indicates mature restructuring rather than suffering. Multiplying Shodhya Pinda by Sodhya factors and dividing mod 27 pinpoints exact sensitive Nakshatras triggered by slow Saturn/Jupiter/Rahu transits.",
    conditions: {
      houses: [1, 2, 12],
      planets: ["Saturn", "Moon", "Jupiter", "Rahu"],
      keywords: ["rotated bav", "sade sati moon bav", "shodhya pinda", "mod 27", "sensitive nakshatra"],
    },
  },
  {
    id: "av_009_varga_bav_d9_d10_d60",
    tradition: "Divisional",
    sourceRef: "Divisional Ashtakavarga Personal Baseline Method",
    topic: "ashtakavarga",
    subTopic: "divisional_ashtakavarga_deltas",
    title: "Divisional Ashtakavarga vs Personal D1 Baseline (D9 Prarabdha, D10 Career, D60 Guard)",
    chunkContent:
      "Ashtakavarga on Vargas (D9, D10, D60) compares each Varga's SAV/BAV totals against the native's own D1 baseline: positive +10/+20 deltas lift destiny trajectory above birth expectations. Crucially, D9 Navamsha BAV/SAV reflects overall Prarabdha and life trajectory—not merely marriage. Planets holding bindus exceeding the mathematical average act as Dasha Helpers inside that Varga. High D60 delta sensitivity flags whether a 1-2 minute birth time shift alters karmic stability.",
    conditions: {
      vargas: ["D1", "D9", "D10", "D60"],
      keywords: ["varga ashtakavarga", "d9 prarabdha", "d10 career", "d60 sensitivity", "dasha helpers", "baseline"],
    },
  },
  {
    id: "av_010_three_stages_of_life_ideals",
    tradition: "Modern",
    sourceRef: "Three Stages of Life SAV 337 Conservation Canon",
    topic: "ashtakavarga",
    subTopic: "three_life_stages_337",
    title: "Three Stages of Life (100 / 102 / 135 = 337) & Classical Ideal Bindus per House",
    chunkContent:
      "Partitioning SAV bindus across life's 3 stages (conserving 337 vs stage avg 112.3): Stage 1 Childhood/Youth (H1-4, classical floor 100), Stage 2 Middle Age (H5-8, classical floor 102), Stage 3 Later Years (H9-12, classical ideal 135) maps where fortune peaks across time. Compare each house against classical ideals [25,22,29,24,25,34,19,24,29,36,54,16]: note H8 (24) and H12 (16) reverse polarity—excessively high bindus in H8/H12 demand proactive health and expense discipline (Trik Watch).",
    conditions: {
      houses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      keywords: ["three stages of life", "childhood", "middle age", "old age", "ideal bindus", "trik watch", "337"],
    },
  },
  {
    id: "av_011_cs_patel_shodhana",
    tradition: "Modern",
    sourceRef: "C.S. Patel Ashtakavarga & Shodhana Reductions",
    topic: "ashtakavarga",
    subTopic: "trikona_ekadhipatya_shodhana",
    title: "C.S. Patel Trikona & Ekadhipatya Shodhana Pinda Reductions",
    chunkContent:
      "Before computing Ayurdaya (longevity estimates) or Pinda multipliers, raw BAV bindus undergo Trikona Shodhana (subtracting minimum bindus across trines 1-5-9, 2-6-10, 3-7-11, 4-8-12) followed by Ekadhipatya Shodhana (balancing dual signs owned by Mars, Mercury, Jupiter, Venus, Saturn). The residual Shodhya Pinda (Rashi Pinda + Graha Pinda) measures enduring planetary longevity and capacity.",
    conditions: {
      keywords: ["trikona shodhana", "ekadhipatya shodhana", "cs patel", "shodhya pinda", "ayurdaya"],
    },
  },

  // ==========================================
  // SECTION 13: DASHA SYSTEMS & GOCHARA VEDHA TRANSITS
  // ==========================================
  {
    id: "dasha_001_six_level_vimshottari",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 46-63 & Udu Dasas",
    topic: "dasha",
    subTopic: "six_level_vimshottari",
    title: "Six-Level Vimshottari Hierarchy: Mahadasha Down to Deha Dasha",
    chunkContent:
      "Vimshottari time-triggers operate across 6 nested scales: Mahadasha (Level 1 — multi-year backdrop), Antardasha (Level 2 — primary theme), Pratyantardasha (Level 3 — seasonal months), Sookshma (Level 4 — weeks), Prana (Level 5 — days/hours), and Deha Dasha (Level 6 Final — exact hours/minutes of physical trigger). Always diagnose the natal house ownership, placement, Shadbala, and mutual relationship (Tatkala/BPHS 5-fold) between MD and AD lords first before zooming to PD and transit triggers.",
    conditions: {
      dashas: ["Vimshottari"],
      keywords: ["vimshottari", "mahadasha", "antardasha", "pratyantardasha", "sookshma", "prana", "deha dasha"],
    },
  },
  {
    id: "dasha_002_yogini_dasha_36",
    tradition: "Parashari",
    sourceRef: "Classical 36-Year Yogini Dasha Canon",
    topic: "dasha",
    subTopic: "yogini_dasha_cycle",
    title: "36-Year Yogini Dasha Triangulation (Mangala to Sankata)",
    chunkContent:
      "Yogini Dasha compresses karma into rapid 1-to-8 year cycles over a 36-year loop starting from Birth Nakshatra: Mangala (Moon, 1y: inner harmony), Pingala (Sun, 2y: vitality/heat), Dhanya (Jupiter, 3y: wealth & expansion), Bhramari (Mars, 4y: wandering & energy), Bhadrika (Mercury, 5y: networking & study), Ulka (Saturn, 6y: testing/duty), Siddha (Venus, 7y: victory & luxury), and Sankata (Rahu, 8y: crisis pivoting). Converging Vimshottari and Yogini periods amplify event certainty.",
    conditions: {
      dashas: ["Yogini"],
      keywords: ["yogini dasha", "mangala", "pingala", "dhanya", "bhramari", "bhadrika", "ulka", "siddha", "sankata"],
    },
  },
  {
    id: "dasha_003_jaimini_chara_dasha",
    tradition: "Jaimini",
    sourceRef: "Jaimini Upadesha Sutras & K.N. Rao Chara Dasha",
    topic: "dasha",
    subTopic: "chara_dasha_sign_periods",
    title: "Jaimini Chara Dasha: Sign Periods, Chara Karakas & Rashi Drishti",
    chunkContent:
      "Chara Dasha times events via signs rather than stars. Each sign period operates through its occupants, planets aspecting it via Jaimini Rashi Drishti (movable aspects fixed excl. adjacent; fixed aspects movable excl. adjacent; dual aspects dual), and the Chara Karakas (AK, AmK, PK, DK). Career surges when the Dasha sign aspects AmK/10th; marriage opens when it contains/aspects DK or UL; relocation triggers when it activates 4th/12th.",
    conditions: {
      dashas: ["Chara"],
      keywords: ["chara dasha", "rashi drishti", "darakaraka", "amatyakaraka", "atmakaraka", "sign period"],
    },
  },
  {
    id: "tran_001_gochara_vedha_vipareeta",
    tradition: "Parashari",
    sourceRef: "Phaladeepika Ch. 26 Gochara Vedha",
    topic: "transits",
    subTopic: "gochara_vedha_locks",
    title: "Classical Gochara Vedha (Obstruction) & Vipareeta Vedha (Cancel Shield)",
    chunkContent:
      "Even auspicious transits from Natal Moon (such as Jupiter in 2/5/7/9/11 or Saturn in 3/6/11) suffer Vedha Lock when another non-exception planet occupies the paired Vedha house from Moon—e.g. for Jupiter: 2nd obstructed by 12th, 5th by 4th, 7th by 3rd, 9th by 10th, 11th by 8th (except Sun-Saturn and Moon-Mercury pairs). Conversely, an inauspicious transit suffers Vipareeta Vedha when a benefic or opposing planet occupies its obstruction point, neutralizing harm.",
    conditions: {
      houses: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      planets: ["Jupiter", "Saturn", "Moon", "Sun", "Mars", "Venus", "Mercury"],
      keywords: ["gochara vedha", "vedha", "vipareeta vedha", "obstruction", "transit jupiter", "transit saturn"],
    },
  },
  {
    id: "tran_002_shani_sade_sati_dhaiya",
    tradition: "Parashari",
    sourceRef: "Sade Sati & Ashtama Shani Reality Check",
    topic: "transits",
    subTopic: "sade_sati_dhaiya",
    title: "Shani Sade Sati (3 Phases), Kantaka/Ashtama Dhaiya & BAV Cushioning",
    chunkContent:
      "Sade Sati unfolds in 3 phases as Saturn transits the 12th (expenses/awakening), 1st (identity restructuring), and 2nd (family/finances) houses from Natal Moon, while Dhaiya spans the 4th (Kantaka) and 8th (Ashtama) houses. Saturn never punishes indiscriminately: if natal Moon holds high BAV (>=5 in those signs) or Saturn is a Yogakaraka/D10 winner, Sade Sati delivers monumental career promotions and durable wealth through hard work.",
    conditions: {
      houses: [1, 2, 4, 8, 12],
      planets: ["Saturn", "Moon"],
      keywords: ["sade sati", "dhaiya", "ashtama shani", "kantaka shani", "saturn transit", "moon"],
    },
  },
  {
    id: "tran_003_rahu_ketu_nodal_transits",
    tradition: "Nadi",
    sourceRef: "Nodal Transit, Rohini Bhedana & Conjunction Canon",
    topic: "transits",
    subTopic: "rahu_ketu_transits",
    title: "Rahu-Ketu Nodal Axis Transits, Shakata Bhedana & Natal Conjunction Amplifiers",
    chunkContent:
      "Retrograde Rahu-Ketu transits remain 18 months per axis, expanding worldly obsession/innovation (Rahu house) while pruning illusions/forcing spiritual detachment (Ketu house). When Rahu transits over Natal Sun, Moon, Venus, or Lagna (or activates Rohini Nakshatra intersections), emotional vigilance is vital. Natally, Rahu+Mercury sharpens digital/analytical genius; Rahu+Jupiter forms Guru-Chandal requiring ethical integrity; Ketu+Moon heightens intuition alongside solitary moods.",
    conditions: {
      planets: ["Rahu", "Ketu", "Moon", "Jupiter", "Mercury", "Venus"],
      keywords: ["rahu transit", "ketu transit", "guru chandal", "rohini bhedana", "nodal axis", "eclipse"],
    },
  },

  // ==========================================
  // SECTION 14: PANCHANGA, MUHURTA & PRASNA
  // ==========================================
  {
    id: "pan_001_five_limbs_angas",
    tradition: "Parashari",
    sourceRef: "Muhurta Chintamani & Classical Panchanga",
    topic: "muhurta",
    subTopic: "panchanga_five_angas",
    title: "Five Panchanga Angas: Tithi (Water), Vara (Fire), Nakshatra (Air), Yoga (Ether), Karana (Earth)",
    chunkContent:
      "Daily Panchanga calibrates the 5 elements: Tithi governs wealth/prosperity (Jala), Vara governs longevity/vitality (Agni), Nakshatra removes obstacles and sets mental rhythm (Vayu), Nitya Yoga governs auspicious bonding/health (Akasha), and Karana ensures work completion (Prithvi). Avoid initiating major deeds during Vishti (Bhadra) when Bhadra resides on Bhuloka (Earth, Moon in Cancer/Leo/Aquarius/Pisces), or during Dagdha Rashis burned by the active Tithi.",
    conditions: {
      keywords: ["panchanga", "tithi", "vara", "nakshatra", "yoga", "karana", "bhadra", "dagdha", "muhurta"],
    },
  },
  {
    id: "pan_002_tarabala_chandrabala",
    tradition: "Parashari",
    sourceRef: "Muhurta Chintamani Personal Alignment",
    topic: "muhurta",
    subTopic: "tarabala_chandrabala",
    title: "Personal Tarabala (9 Stars) & Chandrabala (Moon Strength) Muhurta Gates",
    chunkContent:
      "No universal Muhurta supersedes personal Tarabala and Chandrabala: count from Janma Nakshatra to Transit Moon's Nakshatra mod 9 (favorable: 2 Sampat, 4 Kshema, 6 Sadhana, 8 Mitra, 9 Parama Mitra; avoid: 3 Vipat, 5 Pratyak, 7 Naidhana; 1 Janma is mixed). Count from Janma Rashi to Transit Moon's Rashi (favorable: 1, 3, 6, 7, 10, 11; Chandrashtama 8th, 4th, 12th advise caution).",
    conditions: {
      planets: ["Moon"],
      keywords: ["tarabala", "chandrabala", "chandrashtama", "janma nakshatra", "vipat", "naidhana", "muhurta"],
    },
  },
  {
    id: "pan_003_yogi_avayogi_agnivasa",
    tradition: "Modern",
    sourceRef: "Nadi Panchanga & Yogi/Avayogi Formula",
    topic: "muhurta",
    subTopic: "yogi_avayogi_points",
    title: "Yogi, Sahayogi & Avayogi Points + Agnivasa/Shivavasa & Disha Shool",
    chunkContent:
      "Adding natal Sun + Moon longitudes + 93°20' reveals the Yogi Nakshatra lord (life-long wealth/grace catalyst), its sign lord (Sahayogi), and the 6th planet ahead (Avayogi, bringing sudden hurdles in its periods). In daily ritual planning, check Agnivasa (Homa safe when Tithi + Vara + 1 mod 4 = 0 or 3) and Shivavasa for Rudrabhisheka. For travel, check Disha Shool by weekday (Mon/Sat East; Thu South; Sun/Fri West; Tue/Wed North) and consume simple traditional remedies (e.g. ginger, cardamom, coriander, mirror) before stepping out.",
    conditions: {
      planets: ["Sun", "Moon"],
      keywords: ["yogi", "avayogi", "sahayogi", "agnivasa", "shivavasa", "disha shool", "exit remedy"],
    },
  },
  {
    id: "pan_004_abhijit_rahu_hora_choghadiya",
    tradition: "Parashari",
    sourceRef: "Muhurta Chintamani Daily Clocks",
    topic: "muhurta",
    subTopic: "daily_muhurta_clocks",
    title: "Abhijit Muhurta, Rahu Kalam, Planetary Horas & Choghadiya Precision",
    chunkContent:
      "Daily auspicious selection uses solar-calibrated sunrise/sunset intervals: Abhijit Muhurta (~24 min before/after local solar noon, avoided Wednesday for journeys) shields new launches; Rahu Kalam (~1/8th of daytime) plus Yamaganda and Gulika are avoided for formal contracts. Planetary Horas cycle every unequal sunrise-hour from the day-lord down the Chaldean sequence; Choghadiyas mark Amrit, Shubh, Labh, and Char (favorable) vs Rog, Kaal, and Udveg (avoid).",
    conditions: {
      keywords: ["abhijit muhurta", "rahu kalam", "yamaganda", "hora", "choghadiya", "sunrise", "auspicious time"],
    },
  },
  {
    id: "pan_005_prasna_tajik_yogas",
    tradition: "Tajika",
    sourceRef: "Neelakanta Prasna Tantra & Prasna Marga",
    topic: "muhurta",
    subTopic: "prasna_tajik_ithasala",
    title: "Prasna (Horary) & 16 Tajika Yogas: Ithasala, Muthasila & Ishrafa",
    chunkContent:
      "For an urgent question asked right now, Prasna casts the chart of the moment: if the faster Lagna lord and Karyesha (house lord of the question) are in mutual friendly aspect and the faster planet applies in orb to the slower (Ithasala / Muthasila Yoga), affirmative success manifests swiftly. If the faster planet has already separated in degree (Ishrafa Yoga), the opportunity has passed unless transferred via Nakta/Yamaya light-carrying intermediate planets.",
    conditions: {
      keywords: ["prasna", "horary", "tajika", "ithasala", "ishrafa", "muthasila", "question now"],
    },
  },

  // ==========================================
  // SECTION 15: VASTU SHASTRA & JAIMINI DIRECTIONAL SPACE
  // ==========================================
  {
    id: "vas_001_81_grid_zones",
    tradition: "Vastu",
    sourceRef: "Samarangana Sutradhara & Classical Vastu Shastra",
    topic: "vastu",
    subTopic: "81_pada_zones",
    title: "81-Pada Vastu Purusha Mandala: Sacred Directional Room Allocations",
    chunkContent:
      "Classical 9x9 Vastu Purusha Mandala places water, meditation, study, and light in North-East (Ishanya, Jupiter/Ketu); fire, kitchen, and electronics in South-East (Agneya, Venus/Agni facing East); heavy master bedroom, storage, and structural stability in South-West (Nairutya, Rahu/Earth); guest/movement/logistics in North-West (Vayavya, Moon); cash safe and open clarity in North (Mercury/Kuber); and keeps the central Brahmasthana unencumbered.",
    conditions: {
      keywords: ["vastu", "vaastu", "ishanya", "agneya", "nairutya", "vayavya", "brahmasthana", "kitchen", "bedroom", "entrance"],
    },
  },
  {
    id: "vas_002_32_entrances_remedies",
    tradition: "Vastu",
    sourceRef: "Classical Dvara-Nivesha & Non-Destructive Remedies",
    topic: "vastu",
    subTopic: "entrances_non_destructive_pariharas",
    title: "32 Auspicious Pada Entrances & Non-Destructive Vastu Corrections",
    chunkContent:
      "Canonical main doors align with exalted Padas: Jayanta (E3) & Indra (E4) on East; Mukhya (N2/N3), Bhallata (N4) & Soma/Kuber (N5) on North; Vitatha (S3) & Grihakshata (S4) on South; Sugriva (W3) & Pushpadanta (W4) on West. Instead of structural demolition, classical non-destructive corrections rebalance elemental deficiencies via directional metal strips (Copper SE/E, Silver/Zinc NE/N, Brass W/NW, Lead SW), harmonious wall hues, and consecrated directional Yantras.",
    conditions: {
      keywords: ["main door", "entrance", "vastu remedy", "jayanta", "bhallata", "copper strip", "yantras"],
    },
  },
  {
    id: "vas_003_jaimini_arudha_sav_vastu",
    tradition: "Vastu",
    sourceRef: "Jaimini Arudha Padas & SAV Rashi Dik-Bala Integration",
    topic: "vastu",
    subTopic: "natal_sav_arudha_vastu",
    title: "Personalized Natal Vastu: SAV Directional Bindus + Arudha Lagna & Upapada Zones",
    chunkContent:
      "Overlaying personal SAV Rashi totals onto directional elements (Fire rashis = East, Earth = South, Air = West, Water = North) identifies the native's strongest Dhana-Disha (peak wealth direction) vs vulnerable sector. Simultaneously, the directional sign of Arudha Lagna (AL) governs public workspace facing, 11th from AL activates income flow, and the direction of Upapada Lagna (UL) harmonizes the marital bedroom sanctum.",
    conditions: {
      keywords: ["arudha lagna", "upapada", "vastu direction", "sav direction", "bedroom", "workspace", "dhana disha"],
    },
  },

  // ==========================================
  // SECTION 16: REMEDIES, HEALTH, KOTA CHAKRA & SPIRITUAL SADHANA
  // ==========================================
  {
    id: "rem_001_40_day_sadhana_living_upaya",
    tradition: "Nadi",
    sourceRef: "Living Karmic Remedies & 40-Day Rule",
    topic: "remedies",
    subTopic: "living_upaya_40_day_rule",
    title: "Behavioral Remedies, The 40-Day Sankalpa Rule & Functional Benefic Gemstones",
    chunkContent:
      "Planets shift most reliably when karma aligns physically alongside mantra and charity for an unbroken 40-day Sadhana: donate items of functional malefics/afflicting planets rather than strengthening them; strengthen ONLY Yoga-forming Kendra/Trikona lords (1st, 5th, 9th) with gemstones (Ratna Pariksha), never Dusthana (6/8/12) or Maraka lords! Adopt behavioral upayas: Jupiter (respect teachers, yellow/turmeric seva), Saturn (serve laborers/elders honestly, cleanliness), Mercury (truthful speech, green plants), Mars (athletic discipline, protecting siblings).",
    conditions: {
      houses: [1, 5, 6, 8, 9, 12],
      planets: ["Jupiter", "Saturn", "Mercury", "Mars", "Venus", "Sun", "Moon"],
      keywords: ["remedy", "upaya", "gemstone", "mantra", "40 day", "donation", "dana", "charity"],
    },
  },
  {
    id: "rem_002_kota_chakra_defense",
    tradition: "Parashari",
    sourceRef: "Classical Kota Chakra Transit Defense Matrix",
    topic: "health",
    subTopic: "kota_chakra_siege",
    title: "Kota Chakra Fortification: Kota Swami, Kota Pala & Malefic Transit Siege",
    chunkContent:
      "Kota Chakra maps 28 Nakshatras clockwise and counter-clockwise from Janma Nakshatra around a 4-layer fortress (Stambha inner pillar, Madhya core, Prakara rampart, Bahya exterior). When slow malefics (Saturn, Rahu, Ketu, Mars) enter Stambha/Madhya without Kota Swami (Janma Rashi lord) or Kota Pala defense in stronger entry-exit bands, acute health or reputational pressure strikes. Benefics stationed internally create an impregnable shield.",
    conditions: {
      planets: ["Saturn", "Rahu", "Ketu", "Mars"],
      keywords: ["kota chakra", "kota swami", "kota pala", "stambha", "health crisis", "defense"],
    },
  },
  {
    id: "rem_003_d60_shashtiamsha_ghora_deities",
    tradition: "Divisional",
    sourceRef: "BPHS Ch. 6 Shashtiamsha 60 Deities",
    topic: "remedies",
    subTopic: "d60_shashtiamsha_deities",
    title: "D-60 Shashtiamsha Past-Life Root & Ghora vs Saumya Deity Remediation",
    chunkContent:
      "Shashtiamsha (0°30' arc per division, 2 minutes of birth time per Lagna change) unveils past-life Sanchita Karma via 60 presiding Deities. Planets seated in Ghora, Rakshasa, Kala, Yamaghna, or Pretapurisha Shashtiamshas trigger inexplicable anxiety or repeating karmic resistance unless harmonized with corresponding Vedic/Pauranic Upaya, whereas Deva, Amrita, or Sudha Shashtiamshas grant spontaneous protection across lifetimes.",
    conditions: {
      vargas: ["D60"],
      keywords: ["d60", "shashtiamsha", "sanchita karma", "past life", "deities", "ghora"],
    },
  },
  {
    id: "rem_004_tridosha_medical_astrology",
    tradition: "Parashari",
    sourceRef: "Ayurvedic Medical Jyotish Canon",
    topic: "health",
    subTopic: "tridosha_constitutional_health",
    title: "Ayurvedic Tridosha Balance & House-Body Anatomical Vulnerability Mapping",
    chunkContent:
      "Grahas map to biological humors: Sun & Mars govern Pitta (inflammation, digestion, blood heat); Saturn, Mercury & Rahu govern Vata (nervous system, anxiety, joints, dryness); Moon, Jupiter & Venus govern Kapha (immunity, fluids, hormones, metabolism). Afflictions in House 1 affect head/vitality; 2 affects throat/eyes/diet; 4 affects chest/lungs; 5 affects stomach; 6 triggers acute inflammatory or metabolic complaints; 8 marks chronic genetic conditions; 12 marks sleep and feet.",
    conditions: {
      houses: [1, 2, 4, 5, 6, 8, 12],
      planets: ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu"],
      keywords: ["health", "disease", "tridosha", "vata", "pitta", "kapha", "sleep", "digestion", "medical"],
    },
  },
  {
    id: "rem_005_patanjali_chakra_graha",
    tradition: "Modern",
    sourceRef: "Patanjali Yoga Sutras & Jyotish Chakra Mapping",
    topic: "spirituality",
    subTopic: "seven_chakras_ashtanga",
    title: "Seven-Chakra Planetary Alignment, Bija Mantras & Ashtanga Sadhana",
    chunkContent:
      "Chakras reflect afflicted or empowering grahas in the chart: Muladhara (Saturn/Mars/Earth stability), Svadhisthana (Venus/Moon creativity & emotional flow), Manipura (Sun/Mars willpower & digestion), Anahata (Moon/Venus/Jupiter devotion), Vishuddha (Mercury/Jupiter authentic speech), Ajna (Sun/Moon/Ketu intuition), Sahasrara (Jupiter/Ketu transcendence). Aligning pranayama and Ashtanga limbs (Yama/Niyama before Pranayama/Dhyana) stabilizes the subtle body directly under planetary Dashas.",
    conditions: {
      planets: ["Saturn", "Mars", "Venus", "Moon", "Sun", "Mercury", "Jupiter", "Ketu"],
      keywords: ["chakra", "patanjali", "yoga", "meditation", "pranayama", "muladhara", "anahata", "ajna", "spirituality"],
    },
  },
  {
    id: "rem_006_ishta_devata_dharma_path",
    tradition: "Jaimini",
    sourceRef: "Jaimini Upadesha Sutras Ishta Devata",
    topic: "spirituality",
    subTopic: "ishta_devata_12th_kl",
    title: "Determining Ishta Devata (Personal Liberation Deity) via 12th from Karakamsha",
    chunkContent:
      "Locate the Atmakaraka (highest degree planet) in the D9 Navamsha (Karakamsha Lagna) and inspect the 12th sign from it—or planets aspecting/occupying that 12th space. Its strongest occupant or ruler designates the soul's natural Ishta Devata: Sun (Shiva/Surya/Rama), Moon (Devi/Parvati/Krishna), Mars (Hanuman/Skanda/Narasimha), Mercury (Vishnu), Jupiter (Dakshina Murthy/Vamana), Venus (Lakshmi/Parashurama), Saturn (Shiva/Kurma/Hanuman), Rahu (Durga/Varaha), Ketu (Ganesha/Matsya).",
    conditions: {
      houses: [12],
      vargas: ["D9"],
      keywords: ["ishta devata", "karakamsha", "atmakaraka", "worship", "deity", "moksha", "spirituality"],
    },
  },
  {
    id: "rem_007_arishta_janma_shanti",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 85-96 Janma Shanti",
    topic: "remedies",
    subTopic: "gandanta_moola_shanti",
    title: "Gandanta, Moola Nakshatra & Birth-Limb Janma Shanti Neutralization",
    chunkContent:
      "When Moon, Lagna, or key planets occupy Gandanta water-fire junctions (Ashlesha/Magha, Jyeshtha/Moola, Revati/Ashwini within ~3°20') or afflicted birth moments (Amavasya, Krishna Chaturdashi, Eclipse, Vyatipata), BPHS Ch. 85-96 prescribes non-fear-based Vedic Janma Shantis—water-pot Kalasha worship, Rudrabhisheka, Til-Ghrita dana, and charitable feeding—to harmonize early karmic turbulence cleanly without superstition.",
    conditions: {
      planets: ["Moon"],
      keywords: ["gandanta", "moola", "ashlesha", "jyeshtha", "amavasya", "shanti", "kalasha"],
    },
  },

  // ==========================================
  // SECTION 17: KALAPURUSHA, SIGN ARCHETYPES & NODAL CODES
  // ==========================================
  {
    id: "kal_001_makara_kurma_saturn_fivefold",
    tradition: "Nadi",
    sourceRef: "Capricorn Kurma Metaphysics & Saturn Reach",
    topic: "career",
    subTopic: "makara_capricorn_discipline",
    title: "Makara (Capricorn) Kurma Discipline & Saturn's Five-Fold Structural Reach",
    chunkContent:
      "Capricorn as natural 10th Kalapurusha house governs institutional duty, patience, and enduring mastery. Saturn rules Capricorn and reaches five areas simultaneously: its own sign occupied, 3rd (effort), 7th (partnerships/public), 10th (karma peak) aspects, and its sign lordship domains. When afflicted, rushing breaks foundations; through methodical integrity and service, Saturn converts delayed starts into generational authority.",
    conditions: {
      signs: [10],
      planets: ["Saturn"],
      keywords: ["makara", "capricorn", "kurma", "saturn aspect", "10th house", "discipline"],
    },
  },
  {
    id: "kal_002_meena_pisces_kalapurusha_12",
    tradition: "Nadi",
    sourceRef: "Pisces Kalapurusha 12th Overlay & Special Drishti",
    topic: "spirituality",
    subTopic: "meena_pisces_kalapurusha",
    title: "Meena (Pisces) Kalapurusha 12th Script, Surrender & Elemental Immunity",
    chunkContent:
      "Pisces completes the zodiac as natural 12th house of divine grace, surrender, subconscious vision, and global reach. Planets placed in Pisces dissolve rigid ego boundaries: Venus exalted yields boundless compassion and aesthetic genius; Mercury debilitated trades pedantic rules for intuitive synthesis (reversed into Neechabhanga when supported). Pisces natives flourish when balancing dreamy openness with structured daily routine.",
    conditions: {
      signs: [12],
      planets: ["Jupiter", "Venus", "Mercury"],
      keywords: ["meena", "pisces", "kalapurusha", "12th sign", "exalted venus", "intuition"],
    },
  },
  {
    id: "kal_003_three_rishis_drekkana",
    tradition: "Parashari",
    sourceRef: "Drekkana D3 Modality & Three Rishis Classification",
    topic: "career",
    subTopic: "d3_drekkana_modality",
    title: "D-3 Drekkana Three-Modality Archetypes (Deva, Manushya, Rakshasa Decanates)",
    chunkContent:
      "Each 30-degree sign splits into three 10-degree Drekkanas (D3) reflecting initiation, sustenance, and completion style, paired with Narada, Agastya, and Durvasa Rishi energies. The 3rd house and D3 show sibling bonds, courageous hobbies, communication drive, and hidden tactical initiative—helping choose between advisory roles, independent execution, or investigative breakthroughs.",
    conditions: {
      houses: [3],
      vargas: ["D3"],
      keywords: ["d3", "drekkana", "rishi", "decanate", "courage", "siblings", "modality"],
    },
  },
  {
    id: "kal_004_nuclear_rahu_ketu_squares",
    tradition: "Nadi",
    sourceRef: "Rahu-Ketu 4th/10th Square & 9th House Bhagyodaya",
    topic: "career",
    subTopic: "nodal_squares_bhagyodaya",
    title: "Nodal 4/10 Transit Squares, Paka Lagna & 9th House Bhagyodaya Activation",
    chunkContent:
      "When transiting Rahu and Ketu stand in angular square (4th/10th) to natal Moon, Lagna, or key planets, life undergoes explosive structural pivots—unplugging stale attachments so higher destiny activates. Combine this with Paka Lagna (the sign holding natal Lagna lord, reflecting practical day-to-day focus) and Varsha Chakra progression through the 9th house to pinpoint high-voltage Bhagyodaya luck reversals.",
    conditions: {
      houses: [4, 9, 10],
      planets: ["Rahu", "Ketu"],
      keywords: ["paka lagna", "bhagyodaya", "nodal square", "annual progression", "breakthrough"],
    },
  },
  {
    id: "kal_005_bhagya_bindu_pars_fortuna",
    tradition: "Parashari",
    sourceRef: "Bhagya Bindu (Saham of Fortune) Canon",
    topic: "wealth",
    subTopic: "bhagya_bindu_fortuna",
    title: "Bhagya Bindu (Lagna + Moon - Sun) Fortune Locus & Transit Trigger",
    chunkContent:
      "Bhagya Bindu (day: Ascendant + Moon - Sun; night: Ascendant + Sun - Moon) synthesizes body (Lagna), mind (Moon), and soul (Sun) into one auspicious degree. Whenever benefics occupy or aspect this sign—or when Jupiter/Dasha lord transits across Bhagya Bindu—unearned breakthroughs, auspicious introductions, and financial ease align effortlessly.",
    conditions: {
      planets: ["Sun", "Moon", "Jupiter"],
      keywords: ["bhagya bindu", "pars fortuna", "fortune point", "saham", "luck"],
    },
  },
  {
    id: "kal_006_nakshatra_activation_years",
    tradition: "Nadi",
    sourceRef: "27 Nakshatra Age Activation Wheel & BSP Triggers",
    topic: "dasha",
    subTopic: "nakshatra_bsp_age_triggers",
    title: "Bhrigu Saral Paddhati (BSP) & 27-Nakshatra Age Activation Milestones",
    chunkContent:
      "Age-based Nadi progression cycles through houses (Age mod 12 or house=12-year step) and the 27-Nakshatra wheel from Janma Nakshatra. Specific BSP laws trigger in fixed calendar years regardless of Vimshottari (e.g., Saturn activates 10th from itself at Age 36; Jupiter activates 5th/9th from itself at Age 16/22/32; Mars 28; Venus 25; Rahu 42; Ketu 48), pinpointing exact turning-point years in career, marriage, and residence.",
    conditions: {
      planets: ["Saturn", "Jupiter", "Mars", "Venus", "Rahu", "Ketu"],
      keywords: ["bsp", "bhrigu saral paddhati", "nakshatra activation", "age milestone", "age 28", "age 32", "age 36"],
    },
  },
  {
    id: "kal_007_agni_fire_sign_lineage",
    tradition: "Nadi",
    sourceRef: "Agni Sign Triad (Aries-Leo-Sagittarius) Dharmic Line",
    topic: "spirituality",
    subTopic: "agni_trine_dharma",
    title: "Agni Trine (Dharma Houses 1-5-9 / Fire Signs) & Divine Grace Conduit",
    chunkContent:
      "Planets positioned in or transiting Aries (1st), Leo (5th), and Sagittarius (9th) activate the Agni Dharmic axis: purpose, creative willpower, and higher truth. Jupiter, Sun, or Ketu traversing this fire trine awakens ancestral lineage blessings, mentorship opportunities, and courageous alignment with one's Swadharma.",
    conditions: {
      houses: [1, 5, 9],
      signs: [1, 5, 9],
      planets: ["Sun", "Jupiter", "Ketu"],
      keywords: ["agni", "fire sign", "dharma", "trine", "aries", "leo", "sagittarius", "swadharma"],
    },
  },

  // ==========================================
  // SECTION 18: ADDITIONAL MULTIDISCIPLINARY RULES (TO 100+)
  // ==========================================
  {
    id: "name_002_svara_calling_letters",
    tradition: "Nadi",
    sourceRef: "Svara Jyotish Calling Name Phonetics",
    topic: "name_energy",
    subTopic: "nakshatra_pada_aksharas",
    title: "Janma Nakshatra Pada Akshara & Calling Name Letter Congruence",
    chunkContent:
      "Every Nakshatra's 4 Padas carry classical phonetic syllables (Avakahada Chakra) balancing natal Moon resonance. Simultaneously, dominant Lagna, Lagna lord, Arudha Lagna, and Sun Nakshatra govern the vibration of a person's practical worldly calling name. High congruence between name initial phonetics and natal Lagna/Moon lords amplifies charisma and recognition; harsh antagonism softens through intentional signature spelling or mantra.",
    conditions: {
      planets: ["Moon", "Sun"],
      keywords: ["akshara", "syllable", "calling name", "first letter", "nakshatra pada", "avakahada", "name compatibility"],
    },
  },
  {
    id: "btr_002_tri_epoch_d60_sensitivity",
    tradition: "Divisional",
    sourceRef: "Tri-Epoch Birth Timing (Adhana, Shirodarshana, Bhupatana)",
    topic: "btr",
    subTopic: "tri_epoch_birth_moment",
    title: "Tri-Epoch Birth Moment: Shirodarshana (Appearance) vs Bhupatana (First Breath/Cord)",
    chunkContent:
      "Hospital timestamps sometimes record emergence (Shirodarshana) or delayed paperwork rather than true physiological independence: first independent breath / severing of the umbilical cord (Bhupatana). Because D-60 Lagna shifts roughly every 2 minutes, verifying life milestones against D-9/D-10/D-60 and Moon/Pranapada harmonics confirms whether birth time sits safely mid-sign or on a sensitive boundary cusp.",
    conditions: {
      vargas: ["D9", "D10", "D60"],
      keywords: ["bhupatana", "shirodarshana", "first breath", "hospital time", "btr", "boundary", "2 minutes"],
    },
  },
  {
    id: "jaimini_002_argala_virodhargala",
    tradition: "Jaimini",
    sourceRef: "Jaimini Upadesha Sutras Argala Intervention",
    topic: "general",
    subTopic: "argala_intervention",
    title: "Jaimini Argala (2nd, 4th, 11th, 5th Interventions) & Virodhargala Blocks",
    chunkContent:
      "Planets in the 2nd (wealth/sustenance), 4th (comfort/base), 11th (gains), and 5th (intellect) houses from any reference bhava exert decisive Argala (intervention) shaping its outcome. Obstructions (Virodhargala) sit symmetrically in the 12th, 10th, 3rd, and 9th respectively—blocking Argala only when holding an equal or greater number of planets. Benefic unobstructed Argala empowers even quiet houses.",
    conditions: {
      houses: [2, 3, 4, 5, 9, 10, 11, 12],
      keywords: ["argala", "virodhargala", "intervention", "obstruction", "jaimini", "5th 9th"],
    },
  },
  {
    id: "jaimini_003_swamsha_karakamsha_career",
    tradition: "Jaimini",
    sourceRef: "Jaimini Swamsha & Career Significations",
    topic: "career",
    subTopic: "swamsha_kl_vocation",
    title: "Karakamsha (KL) & Swamsha Occupants for Spiritual & Professional Calling",
    chunkContent:
      "Examining planets in or aspecting Karakamsha (D9 sign of Atmakaraka) reveals innate vocational mastery: Sun gives administration/politics; Moon + Venus brings luxury, hospitality, healing; Mars brings metals, engineering, arms, cooking; Mercury brings writing, commerce, software; Jupiter brings scholarship, finance, scripture; Saturn brings austere institutional service; Rahu brings poisons/pharma, AI, foreign tech; Ketu brings math, clocks, occult liberation.",
    conditions: {
      vargas: ["D9"],
      keywords: ["karakamsha", "swamsha", "atmakaraka", "calling", "profession", "jaimini", "kl"],
    },
  },
  {
    id: "nadi_001_pushkara_navamsha_bhaga",
    tradition: "Parashari",
    sourceRef: "Jataka Parijata Pushkara Navamsha & Pushkara Bhaga",
    topic: "general",
    subTopic: "pushkara_nourishment",
    title: "Pushkara Navamsha & Exact Pushkara Bhaga: Incorruptible Healing Degrees",
    chunkContent:
      "Certain Navamsha padas ruled by Jupiter, Venus, Moon, or Mercury carry Pushkara immunity—plus one exact Pushkara Bhaga degree per sign (e.g., 21° in Fire signs, 14° in Earth, 24° in Air, 7° in Water signs). Planets resting in Pushkara Navamsha (especially Pushkara Vargottama) bounce back from harsh Dashas or afflictions like phoenixes, preserving health, honor, and ultimate success.",
    conditions: {
      vargas: ["D1", "D9"],
      keywords: ["pushkara", "pushkara navamsha", "pushkara bhaga", "vargottama", "recovery", "blessing"],
    },
  },
  {
    id: "nadi_002_karkamsha_d9_vs_d1",
    tradition: "Divisional",
    sourceRef: "Cross-Varga D9 Superimposition Secrets",
    topic: "general",
    subTopic: "d9_lagna_lord_secret",
    title: "Navamsha Lagna Lord & D1-D9 Dispositor Link for Permanent Fruition",
    chunkContent:
      "Inspect not only planets in D9, but where the D1 Lagna lord, 7th lord, and 10th lord land in D9 relative to their D1 signs: movement into trines (1/5/9) or Kendras multiplies stability, whereas falling 6/8/12 away (Shadashtaka or Dwirdwadasha) demands extra conscious adjustment before reaping lasting peace.",
    conditions: {
      houses: [1, 5, 6, 7, 8, 9, 10, 12],
      vargas: ["D1", "D9"],
      keywords: ["d9", "navamsha", "shadashtaka", "fruition", "lagna lord"],
    },
  },
  {
    id: "nadi_003_sun_saturn_father_son_axis",
    tradition: "Parashari",
    sourceRef: "Dignity Inversion & Father-Son Conflict Canon",
    topic: "general",
    subTopic: "sun_saturn_opposition_axis",
    title: "Sun-Saturn Opposition Axis: Authority vs Service, Blind Spots & Reconciliation",
    chunkContent:
      "Sun (soul/authority/father) exalts in Aries where Saturn (structure/effort/masses) debilitates; Saturn exalts in Libra where Sun debilitates. When Sun and Saturn connect via conjunction, 1-7 opposition, or mutual square in a chart, ego clashes with duty, superiors test patience, and balancing personal vision with institutional service becomes the defining growth challenge.",
    conditions: {
      signs: [1, 7],
      planets: ["Sun", "Saturn"],
      keywords: ["sun saturn", "father son", "authority", "libra", "aries", "opposition"],
    },
  },
  {
    id: "nadi_004_saturn_venus_paradox",
    tradition: "Modern",
    sourceRef: "Saturn-Venus Mutual Exchange & Paradox Canon",
    topic: "general",
    subTopic: "saturn_venus_paradox",
    title: "Saturn-Venus Paradox in Vimshottari Mahadasha-Antardasha Sequencing",
    chunkContent:
      "Even though Saturn and Venus are natural friends, their successive 20-year Venus and 19-year Saturn Dashas (and Shukra-Shani / Shani-Shukra Antardashas) behave paradoxically in Bhava Phala: well-placed Saturn-Venus together can confer vast luxury followed by austerity or detachment, especially when one owns Dusthanas or sits weak in D9. Check mutual house count (6/8 vs 3/11 or 5/9) before assuming automatic harmony.",
    conditions: {
      planets: ["Saturn", "Venus"],
      dashas: ["Vimshottari"],
      keywords: ["saturn venus", "shukra shani", "paradox", "antardasha", "friendship"],
    },
  },
  {
    id: "nadi_005_meena_nakshatra_karmic_code",
    tradition: "Parashari",
    sourceRef: "27 Nakshatra Presiding Deities & Psychological Scripts",
    topic: "general",
    subTopic: "nakshatra_deity_nature",
    title: "Nakshatra Presiding Deities & Gana (Deva/Manushya/Rakshasa) Temperament",
    chunkContent:
      "Beyond sign rulership, a planet's occupied Nakshatra deity shapes subconscious reflex: Ashwini Kumaras heal swiftly; Rohini nurtures creative magnetism; Ardra tears down illusions before renewal; Pushya nourishes; Magha honors ancestors; Vishakha focuses laser-like ambition; Anuradha bridges friendships; Moola uproots untruth to the core; Shravana masters deep listening; Revati shepherds peaceful completion.",
    conditions: {
      keywords: ["nakshatra", "deity", "gana", "deva", "rakshasa", "manushya", "moola", "ardra", "pushya"],
    },
  },
  {
    id: "nadi_006_kemadruma_cancellation",
    tradition: "Parashari",
    sourceRef: "Phaladeepika & B.V. Raman Yoga Bhanga",
    topic: "general",
    subTopic: "kemadruma_bhanga",
    title: "Kemadruma Yoga & Its Classical Kendra/Moon Dispositor Cancellations",
    chunkContent:
      "Moon lacking planets in the 2nd and 12th signs from itself forms Kemadruma Yoga (bouts of loneliness or self-reliance), yet it cancels cleanly in most charts whenever: (1) planets occupy Kendras (1/4/7/10) from Lagna OR from Moon; (2) Moon is aspected by Jupiter or a strong benefic; (3) Moon sits in Kendra in D9 Navamsha; (4) Moon's sign lord sits strongly in Kendra.",
    conditions: {
      houses: [1, 2, 4, 7, 10, 12],
      planets: ["Moon", "Jupiter"],
      keywords: ["kemadruma", "moon isolated", "bhanga", "cancellation", "loneliness"],
    },
  },
  {
    id: "nadi_007_gajakesari_strength",
    tradition: "Parashari",
    sourceRef: "Phaladeepika Gajakesari Qualification Rules",
    topic: "general",
    subTopic: "gajakesari_calibration",
    title: "Real Gajakesari Yoga Verification Beyond Naive Angularity",
    chunkContent:
      "Jupiter in a Kendra (1, 4, 7, 10) from Moon forms Gajakesari Yoga (wisdom, lasting goodwill, elevated eloquence), but only reaches full stature when Jupiter is neither debilitated, combust, nor seated in 6/8/12 from Lagna without cancellation, and Moon is well-waxed and unafflicted by Saturn-Rahu.",
    conditions: {
      houses: [1, 4, 7, 10],
      planets: ["Jupiter", "Moon"],
      keywords: ["gajakesari", "jupiter moon", "kendra from moon", "wisdom", "reputation"],
    },
  },
  {
    id: "nadi_008_budha_aditya_orb",
    tradition: "Parashari",
    sourceRef: "Budha-Aditya Yoga True Activation Filter",
    topic: "career",
    subTopic: "budha_aditya_combustion_check",
    title: "Budha-Aditya Yoga Strength: Degree Separation & House Ownership Test",
    chunkContent:
      "Sun-Mercury conjunction occurs frequently (~40% of charts), so authentic Budha-Aditya excellence manifests strongly only when Mercury sits outside severe combustion (>3-4 degrees or retrograde/superior), occupies Gemini, Virgo, Leo, or Taurus, and connects Kendra/Trikona houses (1, 4, 5, 9, 10, 11) rather than 6/8/12.",
    conditions: {
      houses: [1, 4, 5, 9, 10, 11],
      planets: ["Sun", "Mercury"],
      keywords: ["budha aditya", "sun mercury", "intellect", "combust", "analytics"],
    },
  },
  {
    id: "nadi_009_chandra_mangala_balance",
    tradition: "Parashari",
    sourceRef: "Saravali & Wealth/Impulsivity Balance",
    topic: "wealth",
    subTopic: "chandra_mangala_yoga",
    title: "Chandra-Mangala Yoga: Dynamic Earning Drive vs Emotional Reactiveness",
    chunkContent:
      "Moon-Mars conjunction or mutual 7th aspect creates sharp commercial ambition and energetic financial drive (Chandra-Mangala Yoga). When anchored by Earth/Fixed signs or Jupiterian aspect, it fuels business execution; when stressed by Rahu or water-sign haste, mastering emotional patience prevents impulsive spending or domestic friction.",
    conditions: {
      planets: ["Moon", "Mars"],
      keywords: ["chandra mangala", "moon mars", "wealth drive", "impulsive", "business"],
    },
  },
  {
    id: "nadi_010_kaal_sarpa_myth_reality",
    tradition: "Modern",
    sourceRef: "Classical Nodal Hemming Evaluation",
    topic: "general",
    subTopic: "nodal_hemming_evaluation",
    title: "Evaluating All-Planets-Between-Nodes Without Fear-Based Determinism",
    chunkContent:
      "When all 7 classical planets sit inside one half of the Rahu-Ketu axis, classical Parashari treatises emphasize specific Nabhasa patterns and nodal strength rather than fatalistic curses. If Lagna sits outside the axis, if benefics conjoin Rahu/Ketu tightly, or if Pancha Mahapurusha/Rajayogas flourish inside the chart, the native achieves extreme focus, resilience, and dramatic rise after Age 30-36.",
    conditions: {
      planets: ["Rahu", "Ketu"],
      keywords: ["kaal sarpa", "kalasarpa", "rahu ketu axis", "nabhasa", "myth"],
    },
  },
  {
    id: "nadi_011_guru_chandal_discernment",
    tradition: "Nadi",
    sourceRef: "Brihat Jataka & Nodal Philosophy Canon",
    topic: "spirituality",
    subTopic: "guru_chandal_alchemy",
    title: "Jupiter-Rahu Conjunction: Unconventional Wisdom vs Ethical Boundaries",
    chunkContent:
      "Jupiter-Rahu (often dramatized as Guru-Chandal) produces a fiercely independent thinker who questions rigid orthodoxy, excels in cross-cultural innovation, technology, or global law, and learns fastest by questioning mentors. Negative outcomes emerge only if Jupiter is debilitated/weak or the native compromises integrity for shortcuts; benefic aspect turns it into extraordinary intellectual reach.",
    conditions: {
      planets: ["Jupiter", "Rahu"],
      keywords: ["guru chandal", "jupiter rahu", "unorthodox", "mentor", "innovation"],
    },
  },
  {
    id: "nadi_012_punarphoo_saturn_moon",
    tradition: "Nadi",
    sourceRef: "Krishnamurti & Nadi Saturn-Moon Delays",
    topic: "marriage",
    subTopic: "punarphoo_saturn_moon",
    title: "Saturn-Moon Relationship (Punarphoo): Emotional Depth, Caution & Second-Attempt Success",
    chunkContent:
      "Saturn influencing natal Moon by conjunction, aspect, or star lordship introduces Punarphoo—a tendency to over-analyze decisions, experience delays or false starts in marriage/negotiations, and prioritize emotional security. Rather than failure, Punarphoo ensures that what eventually endures is battle-tested and rock-solid.",
    conditions: {
      planets: ["Saturn", "Moon"],
      keywords: ["punarphoo", "saturn moon", "vish yoga", "overthinking", "delay", "marriage"],
    },
  },
  {
    id: "nadi_013_dharma_karmadhipati_9_10",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 40 Rajayoga Core",
    topic: "career",
    subTopic: "dharma_karmadhipati_yoga",
    title: "9th-10th Dharma-Karmadhipati Rajayoga & Ethics-Powered Rise",
    chunkContent:
      "Exchange, conjunction, or mutual aspect between the 9th lord (Fortune/Dharma) and 10th lord (Karma/Career) creates the highest classical Rajayoga—naturally aligning luck with hard work. Single planets owning both 9th and 10th (Saturn for Taurus Lagna, Venus for Capricorn Lagna) carry built-in Yogakaraka authority throughout life.",
    conditions: {
      houses: [9, 10],
      planets: ["Saturn", "Venus"],
      keywords: ["dharma karmadhipati", "9th lord", "10th lord", "rajayoga", "yogakaraka"],
    },
  },
  {
    id: "nadi_014_d6_shasthamsha_health_litigation",
    tradition: "Divisional",
    sourceRef: "Shasthamsha D-6 Diagnostics",
    topic: "health",
    subTopic: "d6_shasthamsha_immunity",
    title: "6th House & D-6 Shasthamsha for Daily Service, Debt Recovery & Immunity",
    chunkContent:
      "While commonly labeled a Dusthana, the 6th is also an Upachaya (house of growth over time): malefics placed in the 6th (Saturn, Mars, Rahu) defeat adversaries, clear debts, and strengthen competitive stamina. Evaluators distinguish acute disease/litigation risk from robust problem-solving by checking D1 6th lord dignity and D-6 strength alongside Lagna BAV.",
    conditions: {
      houses: [6],
      planets: ["Saturn", "Mars", "Rahu"],
      keywords: ["6th house", "debt", "litigation", "enemy", "competition", "upachaya", "immunity"],
    },
  },
  {
    id: "nadi_015_eighth_house_occult_research",
    tradition: "Parashari",
    sourceRef: "8th House Randhra Bhava Dualities",
    topic: "spirituality",
    subTopic: "eighth_house_transformation",
    title: "8th House Dualities: Sudden Transformation, Inheritance, Insurance & Jyotish Mastery",
    chunkContent:
      "Beyond crises and longevity, an empowered 8th house (occupied by Jupiter, Mercury, Ketu, or strong 8th lord) confers deep research genius, occult intuition, actuarial/forensic precision, tax/insurance expertise, and joint assets after marriage. High SAV in 8th warns of dramatic events unless channelled purposefully into transformation, research, or healing.",
    conditions: {
      houses: [8],
      planets: ["Jupiter", "Mercury", "Ketu", "Saturn"],
      keywords: ["8th house", "occult", "research", "inheritance", "longevity", "transformation", "astrology"],
    },
  },
  {
    id: "nadi_016_twelfth_house_moksha_foreign",
    tradition: "Parashari",
    sourceRef: "12th House Vyaya Bhava Balanced View",
    topic: "spirituality",
    subTopic: "twelfth_house_foreign_moksha",
    title: "12th House Balanced Synthesis: Global Expansion, Sleep, Charity & Liberation",
    chunkContent:
      "The 12th house oversees subconscious sleep, expenditures, charitable giving, distant/foreign lands, hospitals/retreats, and final spiritual liberation. Benefics in 12th encourage peaceful rest and global impact; afflicted malefics raise unmanaged expenses, alleviated directly by deliberate charitable giving (Dana) and structured capital allocation.",
    conditions: {
      houses: [12],
      planets: ["Jupiter", "Venus", "Ketu", "Saturn"],
      keywords: ["12th house", "sleep", "expenses", "charity", "foreign", "moksha", "vyaya"],
    },
  },
  {
    id: "nadi_017_second_house_family_voice",
    tradition: "Parashari",
    sourceRef: "2nd House Dhana & Vak Sthana",
    topic: "wealth",
    subTopic: "second_house_speech_savings",
    title: "2nd House Mechanics: Family Lineage, Voice Clarity, Diet & Retained Liquidity",
    chunkContent:
      "Unlike the 11th house (gross income flow), the 2nd house governs net retained savings, early childhood family values, eyesight, food habits, and tone of voice. Jupiter or Mercury here yields persuasive counsel; Mars/Rahu/Saturn without benefic softening demands mindful, non-reactive speech to preserve family wealth and harmony.",
    conditions: {
      houses: [2],
      planets: ["Jupiter", "Mercury", "Venus", "Mars", "Saturn"],
      keywords: ["2nd house", "savings", "family", "speech", "voice", "vak", "food"],
    },
  },
  {
    id: "nadi_018_eleventh_house_upachaya_gains",
    tradition: "Parashari",
    sourceRef: "11th House Labha Bhava Principles",
    topic: "wealth",
    subTopic: "eleventh_house_networks",
    title: "11th House (Labha): Upachaya Growth, Networks, Desires & Realized Gains",
    chunkContent:
      "Every planet (including malefics like Saturn, Rahu, and Mars) tends to generate material gains when positioned in the 11th house—provided it is not severely debilitated in D9 or ruling a harsh maraka friction without support. In business vs job audits, an 11th house SAV above the 10th guarantees high scalability from network leverage.",
    conditions: {
      houses: [11],
      planets: ["Saturn", "Rahu", "Mars", "Jupiter", "Venus"],
      keywords: ["11th house", "labha", "gains", "income", "network", "scalability"],
    },
  },
  {
    id: "nadi_019_fourth_house_mother_sukha",
    tradition: "Parashari",
    sourceRef: "4th House Sukha & Matru Sthana",
    topic: "general",
    subTopic: "fourth_house_peace_heart",
    title: "4th House Sukha Bhava: Emotional Sanctuary, Mother, Vehicles & Heart Peace",
    chunkContent:
      "A high-scoring chart can still feel restless if the 4th house, its lord, and the Moon (emotions) suffer malefic affliction or weak D4 grounding. Assessing 4th house SAV alongside Moon's Paksha strength indicates true inner contentment, maternal warmth, property comfort, and ability to switch off work stress at home.",
    conditions: {
      houses: [4],
      planets: ["Moon", "Venus", "Jupiter"],
      vargas: ["D1", "D4"],
      keywords: ["4th house", "peace of mind", "sukha", "mother", "emotional happiness", "heart"],
    },
  },
  {
    id: "nadi_020_ninth_house_luck_guru",
    tradition: "Parashari",
    sourceRef: "9th House Bhagya & Pitru Sthana",
    topic: "general",
    subTopic: "ninth_house_fortune_grace",
    title: "9th House Bhagya: Father/Mentor Lineage, Higher Dharma & Synchronicity Luck",
    chunkContent:
      "The 9th house is the supreme Trikona of fortune (Bhagya), long journeys, graduate wisdom, and mentors/father. When the 9th lord is strong in D1 and D9 and connects with Lagna or 10th lord, synchronicity cushions adversity across life, converting dead-ends into timely breakthroughs during 9th-lord Antardashas.",
    conditions: {
      houses: [9],
      planets: ["Jupiter", "Sun"],
      keywords: ["9th house", "luck", "fortune", "bhagya", "father", "mentor", "guru"],
    },
  },
  {
    id: "nadi_021_tithi_pravesha_annual",
    tradition: "Parashari",
    sourceRef: "Tithi Pravesha & Varsha Kundali Principles",
    topic: "dasha",
    subTopic: "solar_lunar_return_annual",
    title: "Annual Progression & Varshaphal Hora Lord Filtering Yearly Momentum",
    chunkContent:
      "Year-to-year shifts superimpose Dasha periods against annual natal progression and birthday return lords: identify whether the planetary ruler of the native's current age year (running age vs 12-house Varsha Chakra & Paka Lagna) is functionally friendly to the Lagna and well-placed in D1/D9 to anticipate expansion vs consolidation.",
    conditions: {
      keywords: ["annual", "year", "this year", "varsha chakra", "age progression", "yearly forecast"],
    },
  },
  {
    id: "nadi_022_sudarshana_chakra_triple",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 74 Sudarshana Chakra",
    topic: "general",
    subTopic: "sudarshana_lagna_moon_sun",
    title: "Sudarshana Chakra Triple Synthesis: Reading From Lagna, Moon, and Sun",
    chunkContent:
      "Classical Jyotish never relies on Lagna alone: confirm every major prediction from three anchors simultaneously—Lagna (physical action & body), Chandra Lagna / Moon (emotional reception & mindset), and Surya Lagna / Sun (soul vitality & status). Any house fortified across all three references guarantees undeniable real-world manifestation.",
    conditions: {
      planets: ["Moon", "Sun"],
      keywords: ["sudarshana chakra", "chandra lagna", "surya lagna", "triple confirmation", "from moon"],
    },
  },
  {
    id: "nadi_023_ratna_pariksha_gemstone",
    tradition: "Parashari",
    sourceRef: "Brihat Samhita Ratna Pariksha & Jyotish Gem Therapy",
    topic: "remedies",
    subTopic: "functional_gemstone_safety",
    title: "Ratna Pariksha Gemstone Protocol: Never Strengthen Malefic/Dusthana/Maraka Lords",
    chunkContent:
      "Gemstones act as botanical/mineral amplifiers, NOT protective shields: wearing Ruby, Pearl, Coral, Emerald, Yellow Sapphire, Diamond, or Blue Sapphire boosts the planet's house portfolios indiscriminately. Prescribe gems ONLY for weakened functional benefics (1st, 5th, 9th, or clean Yogakaraka lords) seated outside Dusthanas—never prescribe gemstones for Rahu, Ketu, 6th/8th/12th lords, or acute Maraka lords (for whom Charity/Mantra applies instead).",
    conditions: {
      houses: [1, 5, 6, 8, 9, 12],
      planets: ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"],
      keywords: ["gemstone", "ratna pariksha", "sapphire", "emerald", "ruby", "coral", "pearl", "ring"],
    },
  },
  {
    id: "nadi_024_graha_yuddha_planetary_war",
    tradition: "Parashari",
    sourceRef: "BPHS & Brihat Samhita Planetary War",
    topic: "general",
    subTopic: "graha_yuddha_outcomes",
    title: "Graha Yuddha (Planetary War <1° Separation Among True Taragrahas)",
    chunkContent:
      "When two among Mars, Mercury, Jupiter, Venus, or Saturn come within 1 degree of longitude (Sun, Moon, Rahu, Ketu do not enter classical Graha Yuddha), the planet at lower sidereal longitude in the sign (generally brighter/northern) wins the war and dominates its significations, while the vanquished planet needs sustained remedial support and patience during its Dasha.",
    conditions: {
      planets: ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"],
      keywords: ["graha yuddha", "planetary war", "within 1 degree", "conjunction orb"],
    },
  },
  {
    id: "nadi_025_hora_lagna_ghatika_shree",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 5 Special Lagnas",
    topic: "wealth",
    subTopic: "special_lagnas_hl_gl_sl",
    title: "Special Lagnas: Hora Lagna (Wealth), Ghatika Lagna (Power), Shree Lagna (Fortune)",
    chunkContent:
      "Alongside Ascendant, Special Lagnas pinpoint subtle prosperity reservoirs: Hora Lagna (HL) progresses 1 sign/hour from sunrise Sun and tracks liquid wealth & sustenance; Ghatika Lagna (GL) progresses 1 sign/24-min and reveals fame & power; Shree Lagna (SL) blends Moon's Nakshatra progression with Lagna to attract Goddess Lakshmi's grace. Planets aspecting all three simultaneously yield extraordinary prominence.",
    conditions: {
      keywords: ["hora lagna", "ghatika lagna", "shree lagna", "special lagna", "hl", "gl", "sl"],
    },
  },
  {
    id: "nadi_026_arudha_dara_rajya_padas",
    tradition: "Jaimini",
    sourceRef: "Jaimini Upadesha Sutras Pada Canon",
    topic: "general",
    subTopic: "arudha_padas_a7_a10",
    title: "Dara Pada (A7 Partnerships) & Rajya Pada (A10 Career Rank) Interpretation",
    chunkContent:
      "While AL reflects general public image and UL reflects marriage, A7 (Dara Pada, Arudha of 7th) reflects business collaborators, clients, and romantic attractions, while A10 (Rajya Pada, Arudha of 10th) shows visible workplace stature and public authority. Checking which directions and signs house A7 and A10 highlights natural business alliances and office positioning.",
    conditions: {
      houses: [7, 10],
      keywords: ["dara pada", "a7", "rajya pada", "a10", "arudha", "partners", "authority"],
    },
  },
  {
    id: "nadi_027_lagnesha_sovereign_shield",
    tradition: "Parashari",
    sourceRef: "Lagna & Lagnesha Strength First Axiom",
    topic: "general",
    subTopic: "lagna_lord_primacy",
    title: "Lagnesha Primacy Law: Ascendant Lord Strength Anchors Every Prediction",
    chunkContent:
      "Before judging any isolated yoga for wealth, marriage, or career, measure the Lagna Lord (Lagnesha): even difficult combinations soften into manageable challenges when the Lagna lord sits strong in Kendra/Trikona, receives benefic aspect, or holds Pushkara/Vargottama dignity—because the native possesses vital agency, resilience, and clear judgment.",
    conditions: {
      houses: [1, 4, 5, 7, 9, 10],
      keywords: ["lagnesha", "lagna lord", "ascendant lord", "vitality", "resilience", "foundation"],
    },
  },
  {
    id: "nadi_028_dasha_sandhi_transition",
    tradition: "Modern",
    sourceRef: "Mahadasha Transition Mechanics",
    topic: "dasha",
    subTopic: "dasha_sandhi_overlap",
    title: "Dasha Sandhi (Final & Opening 6-12 Months of Mahadasha Changes)",
    chunkContent:
      "During the last Antardasha of an outgoing Mahadasha (Dasha Chidra) and the opening 6-9 months of the incoming Mahadasha, energy destabilizes as life dismantles old structures (like Venus-Ketu ending, Sun beginning, or Rahu ending, Jupiter beginning). Counsel patience, conservative capital management, and health care during Dasha Sandhi transitions until the new lord stabilizes.",
    conditions: {
      dashas: ["Vimshottari"],
      keywords: ["dasha sandhi", "dasha chidra", "transition", "mahadasha ending", "new dasha"],
    },
  },
  {
    id: "nadi_029_rashi_drishti_vs_graha_drishti",
    tradition: "Jaimini",
    sourceRef: "Parashari vs Jaimini Sight Mechanics",
    topic: "general",
    subTopic: "graha_vs_rashi_drishti",
    title: "Parashari Graha Drishti (Desires) vs Jaimini Rashi Drishti (Manifest Circumstances)",
    chunkContent:
      "Parashari planetary aspects (all aspect 7th; Mars 4/8; Jupiter 5/9; Saturn 3/10) reflect conscious desires and dynamic planetary intentions. Jaimini Rashi Drishti (sign-level fixed/movable/dual sight, skipping adjacent signs) reflects static, unavoidable environmental conditions. Integrating both prevents missing silent Jaimini triggers inside sign Dashas and BTR verification.",
    conditions: {
      planets: ["Mars", "Jupiter", "Saturn"],
      keywords: ["drishti", "aspect", "rashi drishti", "graha drishti", "jaimini", "parashari"],
    },
  },
  {
    id: "nadi_030_solar_lunar_eclipses_natal",
    tradition: "Parashari",
    sourceRef: "Grahan Yoga & Natal Eclipse Degrees",
    topic: "transits",
    subTopic: "eclipse_activation_points",
    title: "Solar/Lunar Eclipse (Grahan) Points & 6-Month Sensitive Activation Windows",
    chunkContent:
      "Seasonal solar and lunar eclipses act like cosmic spotlights sweeping across exact zodiac degrees. When an eclipse falls within 3-5 degrees of natal Sun, Moon, Lagna, or key house lords—especially in Taurus, Leo, Scorpio, Aquarius fixed signs or nodal axes—pivotal events unfold over the ensuing 3-6 months.",
    conditions: {
      planets: ["Sun", "Moon", "Rahu", "Ketu"],
      keywords: ["eclipse", "grahan", "amavasya", "purnima", "new moon", "full moon"],
    },
  },
  {
    id: "nadi_031_indu_2_4_8_support",
    tradition: "Modern",
    sourceRef: "Indu Lagna 2-4-8 Wealth Support Rules",
    topic: "wealth",
    subTopic: "indu_lagna_support",
    title: "Indu Lagna 2nd, 4th & 8th Support Houses & Transit Asset Activation",
    chunkContent:
      "Evaluate not just Indu Lagna itself, but the 2nd (retained cash), 4th (real estate comfort), and 8th (leveraged/passive/inherited capital) houses from Indu Lagna. When transiting Jupiter, Venus, or the active Dasha lord crosses Indu Lagna or trines it, income streams multiply visibly through alignment with that sign's industry.",
    conditions: {
      houses: [2, 4, 8],
      planets: ["Jupiter", "Venus"],
      keywords: ["indu lagna", "2nd from indu", "wealth portal", "passive wealth", "prosperity"],
    },
  },
  {
    id: "nadi_032_vargottama_strength",
    tradition: "Parashari",
    sourceRef: "Brihat Jataka & BPHS Vargottama Principle",
    topic: "general",
    subTopic: "vargottama_persistence",
    title: "Vargottama Sign Continuity (Same Sign in D1 and D9) & Inner Certainty",
    chunkContent:
      "When Lagna or any planet occupies the identical Rashi in both D1 and D9 (e.g., Mars in Scorpio in D1 and D9), it is Vargottama—carrying unwavering strength like occupying an own sign. Even if difficult houses are involved, a Vargottama planet refuses superficiality and fulfills its core promise authentically.",
    conditions: {
      vargas: ["D1", "D9"],
      keywords: ["vargottama", "d1", "d9", "strength", "stability", "lagna vargottama"],
    },
  },
  {
    id: "nadi_033_retrograde_vakri_rules",
    tradition: "Nadi",
    sourceRef: "Retrograde Graha Re-evaluation Canon",
    topic: "general",
    subTopic: "retrograde_unfinished_karma",
    title: "Retrograde Planets (Cheshta Bala): Unfinished Contracts, Delays & Non-Linear Breakthroughs",
    chunkContent:
      "Retrograde planets (Mercury, Venus, Mars, Jupiter, Saturn) hold near-maximum Cheshta Bala (motional drive) and signal unfinished past-life contracts: Mercury retrograde brings unconventional synthesis and re-writing contracts; Venus retrograde deepens non-traditional values/relationship standards; Mars retrograde channels strategy over impulsive force; Jupiter retrograde favors independent mentorship; Saturn retrograde reconstructs life from within at Age 36.",
    conditions: {
      planets: ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"],
      keywords: ["retrograde", "vakri", "cheshta bala", "unfinished karma", "past life"],
    },
  },
  {
    id: "nadi_034_outer_signs_aries_taurus_gemini_cancer",
    tradition: "Parashari",
    sourceRef: "Kalapurusha 12 Rashis Tattva & Modality Matrix",
    topic: "general",
    subTopic: "rashi_elements_modalities",
    title: "Sign Tattvas & Modalities (Chara Moveable, Sthira Fixed, Dvisvabhava Dual)",
    chunkContent:
      "Every Rashi combines a Tattva (Fire=initiation/vision, Earth=tangible execution/assets, Air=intellect/communication, Water=emotion/intuition) and a Guna/Modality: Movable Chara signs (Aries, Cancer, Libra, Capricorn) trigger swift change and travel; Fixed Sthira signs (Taurus, Leo, Scorpio, Aquarius) lock stability, wealth retention, and stubborn perseverance; Dual signs (Gemini, Virgo, Sagittarius, Pisces) confer versatility, dual careers, and counsel.",
    conditions: {
      signs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      keywords: ["chara", "sthira", "dvisvabhava", "movable", "fixed", "dual", "fire", "earth", "air", "water"],
    },
  },
  {
    id: "nadi_035_mangalya_8th_house_female",
    tradition: "Parashari",
    sourceRef: "Stri Jataka 8th House Mangalya Sthana",
    topic: "marriage",
    subTopic: "8th_house_marital_tie",
    title: "8th House (Mangalya Sthana) & 2nd House Family Sustenance in Marriage Durability",
    chunkContent:
      "Marriage longevity rests on the 7th-8th-2nd triad: while the 7th initiates partnership, the 8th (2nd from 7th) sustains shared finances, intimacy, and the partner's lifespan/continuity, and the 2nd (family clan/speech) keeps domestic trust intact. Strong Jupiter or benefic aspects shielding the 8th lord neutralize marital turbulence far better than surface compatibility points.",
    conditions: {
      houses: [2, 7, 8],
      planets: ["Jupiter", "Venus"],
      keywords: ["mangalya sthana", "marital longevity", "8th house marriage", "in-laws", "joint finance"],
    },
  },
  {
    id: "nadi_036_d12_dwadasamsa_ancestry",
    tradition: "Divisional",
    sourceRef: "D-12 Padma Chakra Parents & Lineage",
    topic: "spirituality",
    subTopic: "d12_parents_ancestry",
    title: "D-12 Dwadasamsa (Padma Chakra) for Parents, Lineage Blessings & Pitru Karma",
    chunkContent:
      "The 12th division (D-12 Dwadasamsa) evaluates biological parents, ancestral blessings, and inherited familial tendencies. Fortifying Sun/9th in D-12 honors paternal lineage while Moon/4th honors maternal lineage; unafflicted D-12 Kendras signify enduring ancestral protection (Pitru Ashirvad), whereas D-12 afflictions recommend periodic Shraddha/Tarpan & charitable remembrance.",
    conditions: {
      houses: [4, 9],
      planets: ["Sun", "Moon"],
      vargas: ["D12"],
      keywords: ["d12", "dwadasamsa", "padma chakra", "parents", "ancestors", "pitru", "lineage"],
    },
  },
  {
    id: "nadi_037_kalamsa_cuspal_interlinks",
    tradition: "Modern",
    sourceRef: "Cuspal Interlinks Sub-Sub Lord Architecture",
    topic: "general",
    subTopic: "kcil_cuspal_sub_lords",
    title: "Cuspal Interlinks & Sub-Sub Lord Star-Level Micro-Precision",
    chunkContent:
      "At sub-lord resolution inside each Bhava cusp, a planet delivers primarily what its Nakshatra (Star) lord signifies, filtered by the Sub-lord's ultimate verdict (Positional Status of 1/2/3/6/10/11 favors material fulfillment; uncommitted 5/9/12 shifts toward learning or service). Inspecting star-lord -> sub-lord chains resolves why two people with identical D1 signs experience opposite outcomes.",
    conditions: {
      houses: [1, 2, 3, 5, 6, 9, 10, 11, 12],
      keywords: ["sub lord", "star lord", "cuspal interlinks", "kcil", "nakshatra lord"],
    },
  },
  {
    id: "nadi_038_btr_kunda_pranapada",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 3 Pranapada & Kunda Correspondence",
    topic: "btr",
    subTopic: "kunda_pranapada_rectification",
    title: "Kunda Lagna (81x Lagna) & Pranapada Harmony for Human Birth Rectification",
    chunkContent:
      "Classical Parashari rectification cross-checks Kunda Lagna (Lagna longitude x 81 mod 360, falling in trines/7th to Moon or Lagna) alongside Pranapada Lagna (PP, advancing from Sun by local Ishtakala in Palas x 4, appearing in trines/7th from Natal Lagna or Moon). When raw hospital time places PP out of harmonic relation, adjusting minutes until PP & D-60 alignment click confirms accurate rectification.",
    conditions: {
      planets: ["Sun", "Moon"],
      vargas: ["D1", "D9", "D60"],
      keywords: ["pranapada", "kunda lagna", "ishtakala", "rectification", "btr", "pala"],
    },
  },
  {
    id: "nadi_039_meena_nadi_jeeva_sareera",
    tradition: "Nadi",
    sourceRef: "Meena Nadi Stellar Jeeva & Sareera Planets",
    topic: "general",
    subTopic: "jeeva_sareera_nadi",
    title: "Meena Nadi: Star-Lord Jeeva (Life) vs Sub-Dispositor Sareera (Vehicle)",
    chunkContent:
      "Meena Nadi separates a planet's behavior into its own nature, its occupied Nakshatra lord (Jeeva — guiding intelligence), and that star lord's star/sign dispositor (Sareera — physical outcome). A planet placed uncomfortably can still deliver eminence if its Jeeva & Sareera planets hold strength in Kendras/Trikonas.",
    conditions: {
      keywords: ["meena nadi", "jeeva", "sareera", "star lord", "nadi stellar"],
    },
  },
  {
    id: "nadi_040_lal_kitab_rin_karmic_debts",
    tradition: "Modern",
    sourceRef: "Lal Kitab Karmic Debts (Rina) & Simple Remediation",
    topic: "remedies",
    subTopic: "lal_kitab_debts_remedies",
    title: "Lal Kitab Karmic Rinas (Pitru, Matru, Stri, Devata) & Everyday Acts of Balance",
    chunkContent:
      "Practical remediation identifies dormant karmic debts from planetary house clusters: Pitru Rina (afflicted 2/5/9/12 with Mercury/Venus/Rahu), Stri Rina (harm to partner trust/afflicted Venus-7th), and Devata/Swarupa Rina. Symbolic grounding acts—serving clean food to birds/strays, honoring elders, avoiding deceit in contracts, and caring for running water/trees—dissolve subtle friction without fear.",
    conditions: {
      houses: [2, 5, 7, 9, 12],
      planets: ["Venus", "Mercury", "Rahu", "Jupiter"],
      keywords: ["lal kitab", "rina", "karmic debt", "pitru rina", "practical remedy", "teva"],
    },
  },
  {
    id: "nadi_041_sanketanidhi_subha_karta",
    tradition: "Parashari",
    sourceRef: "Sanketanidhi & Subhakartari / Papakartari",
    topic: "general",
    subTopic: "kartari_hemming",
    title: "Shubhakartari (Benefic Hemming) vs Papakartari (Malefic Pincer Stress)",
    chunkContent:
      "Houses or planets flanked strictly on both sides (2nd and 12th from them) by natural malefics (Saturn, Mars, Rahu, Ketu, Sun) suffer Papakartari—pressurized constriction requiring extra effort to break through. Conversely, being flanked on both sides by Jupiter, Venus, unafflicted Mercury, or waxing Moon creates Shubhakartari, wrapping that house/planet in protective abundance.",
    conditions: {
      houses: [2, 12],
      keywords: ["papakartari", "shubhakartari", "hemming", "scissored", "protected"],
    },
  },
  {
    id: "nadi_042_d1_lagna_lord_career_surroundings",
    tradition: "Nadi",
    sourceRef: "D1 10th House Workplace Surroundings & D10 Sign Archetype",
    topic: "career",
    subTopic: "workplace_environment_d10",
    title: "D-1 10th House Physical Surroundings & D1 Lagna Lord D-10 Career Archetype",
    chunkContent:
      "To identify concrete workplace environments: inspect the sign and occupants of D-1 10th house alongside the D-10 sign of D-1 Lagna lord. Gemini/Mercury brings media hubs, exchanges, analytics desks; Leo/Sun brings flagship institutions, stage, government; Capricorn/Saturn brings large industrial/legal hierarchies; Scorpio/Aquarius bring deep research labs, cybersecurity, markets, or non-traditional startups.",
    conditions: {
      houses: [10],
      vargas: ["D1", "D10"],
      keywords: ["workplace", "environment", "surroundings", "10th house sign", "d10 archetype"],
    },
  },
  {
    id: "nadi_043_saturn_moon_5_fold_awareness",
    tradition: "Modern",
    sourceRef: "Planetary Dignity Awareness vs Blind Spot",
    topic: "spirituality",
    subTopic: "exalted_conscious_debilitated_blindspot",
    title: "Exalted Consciousness vs Debilitated Blind Spot in Sign Lordships",
    chunkContent:
      "An exalted planet operates with luminous high standards and sharp awareness in that house, sometimes bringing perfectionism until relaxed; a debilitated planet often hides a psychological blind spot—undervaluing or overcompensating a core theme until life challenges force deliberate mastery, frequently resulting in deep empathy and resilience once overcome.",
    conditions: {
      keywords: ["exalted", "debilitated", "blind spot", "awareness", "dignity"],
    },
  },
  {
    id: "nadi_044_chandra_ashtakavarga_bindu_49",
    tradition: "Parashari",
    sourceRef: "Sarvartha Chintamani & Moon BAV Emotional Balance",
    topic: "ashtakavarga",
    subTopic: "moon_bav_mental_resilience",
    title: "Moon Bhinnashtakavarga (49 Bindus): Measuring Mental Calm & Transit Days",
    chunkContent:
      "Among all 7 BAVs, Moon BAV (49 total points) directly traces emotional steadiness, public goodwill, and sleep comfort. Signs where natal Moon holds 5–8 bindus bring uplifting mood, smooth negotiations, and harmonious relationships whenever the daily Moon transits them; signs holding 0–2 Moon bindus call for quiet self-care rather than high-stakes emotional confrontation.",
    conditions: {
      planets: ["Moon"],
      keywords: ["moon bav", "mental peace", "49 bindus", "daily moon", "emotional calm"],
    },
  },
  {
    id: "nadi_045_jupiter_saturn_bav_thresholds",
    tradition: "Parashari",
    sourceRef: "Brihat Parashara & Gochara BAV Transit Filter",
    topic: "transits",
    subTopic: "bav_transit_score_filter",
    title: "BAV Transit Filter: Why Jupiter or Saturn Succeeds or Stalls in Specific Signs",
    chunkContent:
      "Gochar position from Moon is only half the story: evaluate how many Bhinnashtakavarga bindus (out of 8) transiting Jupiter or Saturn holds inside the exact Rashi it currently traverses. >=4–8 BAV bindus (with >28 SAV) unlock generous fulfillment even in neutral houses; <=2 BAV bindus constrict expected blessings into modest, effort-heavy progress.",
    conditions: {
      planets: ["Jupiter", "Saturn"],
      keywords: ["jupiter transit", "saturn transit", "bav score", "sav 28", "gochar"],
    },
  },
  {
    id: "nadi_046_rahu_ketu_18_year_nodal_returns",
    tradition: "Modern",
    sourceRef: "Nodal Return Cycles (18.6, 37.2, 55.8 Years)",
    topic: "transits",
    subTopic: "nodal_returns",
    title: "18.6-Year Nodal Return & 9.3-Year Half-Return Life Course Corrections",
    chunkContent:
      "Rahu and Ketu return to their natal signs every ~18.6 years (Ages 18-19, 37, 55-56) and invert into half-returns at Ages 9, 27-28, 46, and 65. Full nodal returns pull natives sharply toward their future Rahu mission (breakthrough ambition, career reorientation, international pivot), while half-returns test whether relationships and work honor authentic Ketu detachment vs unhealthy attachment.",
    conditions: {
      planets: ["Rahu", "Ketu"],
      keywords: ["nodal return", "age 18", "age 28", "age 37", "age 46", "rahu ketu return"],
    },
  },
  {
    id: "nadi_047_saturn_return_29_58",
    tradition: "Parashari",
    sourceRef: "Sade Sati & 29.5-Year Saturn Return Canon",
    topic: "transits",
    subTopic: "saturn_return_maturity",
    title: "Saturn Return (Ages 29-30 & 58-60): Structural Accountability & Lasting Harvest",
    chunkContent:
      "When transiting Saturn completes a full 29.5-year orbit back to its natal longitude around Age 29-30 (and Age 58-60), flimsy foundations collapse so durable institutions can take root. Whatever aligns honestly with duty, craftsmanship, and ethical patience accelerates dramatically immediately afterward.",
    conditions: {
      planets: ["Saturn"],
      keywords: ["saturn return", "age 29", "age 30", "age 59", "karma", "accountability"],
    },
  },
  {
    id: "nadi_048_jupiter_12_year_cycle",
    tradition: "Parashari",
    sourceRef: "Guru Bhramana 12-Year Blessing Cycle",
    topic: "transits",
    subTopic: "jupiter_12yr_cycle",
    title: "Jupiter 12-Year Expansion Cycle (Ages 12, 24, 36, 48, 60) & Kendra/Trikona Transits",
    chunkContent:
      "Jupiter spends ~12 months per sign, blessing the sign it occupies plus 5th, 7th, and 9th houses from it simultaneously. Whenever transiting Jupiter sweeps over natal 1st, 5th, 9th, 10th, or 11th lords (or Natal Moon's 2/5/7/9/11 without Vedha), expansion in education, offspring, finances, or status arrives visibly.",
    conditions: {
      planets: ["Jupiter"],
      keywords: ["jupiter return", "age 24", "age 36", "age 48", "guru transit", "expansion"],
    },
  },
  {
    id: "nadi_049_kendra_4_pillars_house_links",
    tradition: "Parashari",
    sourceRef: "Bhava Inter-Connectedness Axioms",
    topic: "general",
    subTopic: "kendra_vs_trikona_pillar",
    title: "Kendras (Action Vishnu Sthana) vs Trikonas (Grace Lakshmi Sthana)",
    chunkContent:
      "Kendras (1, 4, 7, 10) govern tangible effort, willpower, and worldly structure (Vishnu Sthana); Trikonas (1, 5, 9) govern innate fortune, creative grace, and Purva Punya (Lakshmi Sthana). The union of a Kendra lord with a Trikona lord creates Rajayoga—turning disciplined action into enduring prosperity and status.",
    conditions: {
      houses: [1, 4, 5, 7, 9, 10],
      keywords: ["vishnu sthana", "lakshmi sthana", "kendra", "trikona", "rajayoga"],
    },
  },
  {
    id: "nadi_050_maraka_2_7_longevity_prudence",
    tradition: "Parashari",
    sourceRef: "Classical Maraka Dasha Assessment",
    topic: "health",
    subTopic: "maraka_2_7_interpretation",
    title: "Ethical Maraka Interpretation: Stress Triggers vs Fatalistic Prediction",
    chunkContent:
      "Lords of the 2nd and 7th houses function as classical Marakas (testing houses under intense Dasha stress), especially when connected with 8th/12th lords. In modern consultation, Maraka periods mark critical checkpoints to guard physical health, stress management, preventive medicine, and prudent estate planning—NEVER predict death or medical fatality, upholding compassionate Jyotish ethics.",
    conditions: {
      houses: [2, 7, 8, 12],
      keywords: ["maraka", "longevity", "health caution", "2nd lord", "7th lord", "ethics"],
    },
  },
  {
    id: "nadi_051_chandra_surpassed_sun_paksha",
    tradition: "Parashari",
    sourceRef: "Paksha Bala (Waxing vs Waning Moon)",
    topic: "general",
    subTopic: "paksha_bala_moon_strength",
    title: "Lunar Paksha Bala: Shukla (Waxing) Expansion vs Krishna (Waning) Depth",
    chunkContent:
      "Moon's benefic potency hinges sharply on lunar phase (Paksha Bala): from Shukla Chaturthi through Krishna Panchami (bright Moon), Moon radiates natural beneficence, emotional openness, and rapid recovery; near Amavasya (New Moon, within ~36° of Sun), Moon turns deeply reflective, sensitive, and introspective—requiring Jupiterian aspect or strong 4th lord to fortify emotional confidence.",
    conditions: {
      planets: ["Moon", "Sun", "Jupiter"],
      keywords: ["paksha bala", "shukla paksha", "krishna paksha", "waning moon", "waxing moon", "amavasya"],
    },
  },
  {
    id: "nadi_052_d16_shodashamsha_vehicles",
    tradition: "Divisional",
    sourceRef: "Parashari D-16 Shodashamsha (Kalamsha)",
    topic: "wealth",
    subTopic: "d16_vehicles_luxuries",
    title: "D-16 Shodashamsha for Vehicles, Luxury Comforts & Inner Joy",
    chunkContent:
      "The 16th division (D-16) reveals luxury conveyances, inner happiness from material comforts, and physical safety during travel. Strong Venus and 4th lord in D-16 Kendras or Trikonas bring smooth enjoyment of vehicles and domestic refinement; heavy malefic affliction on D-16 Lagna/4th advises road prudence and conservative luxury debt.",
    conditions: {
      houses: [4],
      planets: ["Venus"],
      vargas: ["D16"],
      keywords: ["d16", "shodashamsha", "car", "vehicle", "luxury", "comfort"],
    },
  },
  {
    id: "nadi_053_d20_vimshamsha_upasana",
    tradition: "Divisional",
    sourceRef: "Parashari D-20 Vimshamsha Devotion",
    topic: "spirituality",
    subTopic: "d20_spiritual_upasana",
    title: "D-20 Vimshamsha for Upasana, Meditation Depth & Religious Evolution",
    chunkContent:
      "While D-9 shows dharma and D-60 shows past-life debt, D-20 Vimshamsha measures devotional focus (Upasana) and spiritual practices that actually stick. Planets in D-20 Lagna, 5th (Mantra Siddhi), and 9th (Grace) indicate which spiritual path feels natural: Bhakti (Moon/Venus/Jupiter), Karma Yoga (Saturn), Raja/Dhyana (Ketu/Sun), or Tantra/Prana mastery (Mars/Rahu).",
    conditions: {
      houses: [1, 5, 9],
      vargas: ["D20"],
      keywords: ["d20", "vimshamsha", "upasana", "mantra siddhi", "bhakti", "sadhana"],
    },
  },
  {
    id: "nadi_054_sun_upachaya_leadership",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 11 Upachaya Malefics",
    topic: "career",
    subTopic: "malefics_in_3_6_10_11",
    title: "Natural Malefics in Upachayas (3, 6, 10, 11) Yield Competitive Resilience",
    chunkContent:
      "Natural malefics (Saturn, Mars, Rahu, Sun) placed in Upachaya houses (3, 6, 10, 11) grow steadily stronger with age and effort, providing competitive grit, tactical courage, and organizational dominance—whereas natural malefics in sensitive water/relationship houses (4, 7, 8) demand emotional maturity.",
    conditions: {
      houses: [3, 6, 10, 11],
      planets: ["Saturn", "Mars", "Rahu", "Sun"],
      keywords: ["upachaya", "3 6 10 11", "malefics", "competitive", "resilience"],
    },
  },
  {
    id: "nadi_055_saturn_mars_clash_discipline",
    tradition: "Parashari",
    sourceRef: "BPHS & BNN Saturn-Mars Technical Energy",
    topic: "career",
    subTopic: "saturn_mars_technical_synergy",
    title: "Saturn-Mars Conjunction/Aspect: Friction, Engineering & Disciplined Technical Power",
    chunkContent:
      "Saturn (brake, structure, delay) confronting Mars (accelerator, fire, action) creates inner tension unless channeled deliberately into technical engineering, surgery, hardware, defense, athletics, or crisis operations. Unchanneled, it brings impatience with red tape; channeled, it creates unstoppable mechanical precision.",
    conditions: {
      planets: ["Saturn", "Mars"],
      keywords: ["saturn mars", "engineering", "technical", "surgery", "tension", "brakes"],
    },
  },
  {
    id: "nadi_056_venus_jupiter_dual_gurus",
    tradition: "Parashari",
    sourceRef: "Deva Guru vs Asura Guru Dynamics",
    topic: "general",
    subTopic: "jupiter_venus_opposition_harmony",
    title: "Jupiter-Venus Polarity: Spiritual Dharma vs Worldly Pragmatism",
    chunkContent:
      "Both Jupiter (Deva Guru — wisdom, ethics, expansion) and Venus (Daitya Guru — strategy, diplomacy, material luxury, arts) are gurus of immense learning. Together or in mutual aspect, they yield high prosperity, refined counsel, and teaching/consulting excellence—requiring conscious balance between idealistic duty and pragmatic enjoyment.",
    conditions: {
      planets: ["Jupiter", "Venus"],
      keywords: ["jupiter venus", "two gurus", "wisdom", "luxury", "diplomacy", "wealth"],
    },
  },
  {
    id: "nadi_057_mercury_moon_mind_intellect",
    tradition: "Parashari",
    sourceRef: "Budha-Chandra Cognitive vs Emotional Bridge",
    topic: "education",
    subTopic: "moon_mercury_synthesis",
    title: "Moon-Mercury Mechanics: Emotional Intuition Bridging Analytical Logic",
    chunkContent:
      "Pauranic lore links Mercury as Moon's intellectual child: when Moon (Chandra — feeling/mind) and Mercury (Budha — discrimination/logic) support each other by trine/aspect or benefic sign exchange, the native communicates brilliantly and reads people accurately. In 6/8 relationships or afflicted by Rahu, separating anxious mood from cool analytical fact restores clarity.",
    conditions: {
      planets: ["Moon", "Mercury"],
      keywords: ["moon mercury", "mind", "intellect", "communication", "anxiety", "clarity"],
    },
  },
  {
    id: "nadi_058_ketu_detachment_moksha_karaka",
    tradition: "Nadi",
    sourceRef: "Ketu Past-Life Mastery & Liberation Canon",
    topic: "spirituality",
    subTopic: "ketu_detachment_perfection",
    title: "Ketu Placement Law: Past-Life Mastery, Dissatisfaction & Mathematical Precision",
    chunkContent:
      "The house occupied by Ketu marks an area already mastered in past lives—yielding detached insight, intuitive precision (great for programming, mathematics, research, spirituality), alongside nagging inner indifference toward worldly applause there. Where Rahu craves hunger, Ketu liberates cleanly when pursued with service rather than escapism.",
    conditions: {
      planets: ["Ketu", "Rahu"],
      keywords: ["ketu", "past life", "detachment", "moksha", "mathematics", "intuition"],
    },
  },
  {
    id: "nadi_059_rahu_house_amplification",
    tradition: "Nadi",
    sourceRef: "Rahu Amplifier & Dispositor Mirror",
    topic: "general",
    subTopic: "rahu_dispositor_rule",
    title: "Rahu Dispositor Rule: Shadow Nodes Deliver Through Their Sign Lord & Aspects",
    chunkContent:
      "Rahu and Ketu possess no physical signs of their own (save co-lordship of Aquarius/Scorpio): in any Dasha or interpretation, Rahu amplifies the house it occupies, the planets conjoined with it, and predominantly reflects the strength and dignity of its Sign Dispositor alongside aspecting planets.",
    conditions: {
      planets: ["Rahu", "Ketu"],
      keywords: ["rahu dispositor", "ketu dispositor", "rahu house", "shadow planet"],
    },
  },
  {
    id: "nadi_060_kalapurusha_12_houses_anatomy",
    tradition: "Parashari",
    sourceRef: "Brihat Jataka Kalapurusha Matrix",
    topic: "general",
    subTopic: "kalapurusha_sign_overlay",
    title: "Kalapurusha Overlay Rule: Weighing Lagna House Against Natural Zodiac Sign (Aries=1..Pisces=12)",
    chunkContent:
      "Every prediction deepens by layering the native's ascendant house over the natural Kalapurusha sign—for example, Aquarius rising puts Cancer (mother/nourishment/4th natural sign) in the 6th house of service, making care/food/daily problem-solving central to career, while Leo rising puts Cancer in the 12th, turning deep sleep/foreign stays into emotional sanctuary.",
    conditions: {
      signs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      keywords: ["kalapurusha", "natural zodiac", "sign overlay", "house superimposition"],
    },
  },
  {
    id: "nadi_061_arudha_11_12_inflow_leak",
    tradition: "Jaimini",
    sourceRef: "Jaimini AL Financial Flow Canon",
    topic: "wealth",
    subTopic: "11th_12th_from_al",
    title: "11th & 12th From Arudha Lagna (AL): Financial Inflow Channels vs Legitimate Expenses",
    chunkContent:
      "Check the 11th and 12th houses from Arudha Lagna (AL): benefics or strong lords in the 11th from AL assure steady public gains and prosperous client channels, whereas planets in the 12th from AL show where money flows out (Jupiter/Sun in 12th from AL -> taxes, charitable institutions, or royal expenses; Saturn/Rahu -> operational overhead).",
    conditions: {
      houses: [11, 12],
      keywords: ["arudha lagna", "11th from al", "12th from al", "gains", "expenses"],
    },
  },
  {
    id: "nadi_062_d3_d9_d10_d60_sync",
    tradition: "Divisional",
    sourceRef: "Multi-Varga Strength Integration",
    topic: "general",
    subTopic: "shodashavarga_dignity_count",
    title: "Shodashavarga Strength Tiers (Parijata to Devaloka) Across Vargas",
    chunkContent:
      "When evaluating a planet's enduring power to manifest promises, count how many divisional charts (out of Varga sets like Shad-Varga or Dasha-Varga D1/D2/D3/D7/D9/D10/D12/D16/D30/D60) place it in exaltation, Moolatrikona, own, or friendly signs: 2 vargas = Parijatamsha, 3 = Uttamamsha, 4 = Gopuramsha, 5 = Simhasanamsha, uplifting ordinary Yogas into historic prominence.",
    conditions: {
      vargas: ["D1", "D3", "D7", "D9", "D10", "D12", "D60"],
      keywords: ["shodashavarga", "parijata", "gopura", "simhasana", "varga strength"],
    },
  },
  {
    id: "nadi_063_hora_d2_wealth_channel",
    tradition: "Divisional",
    sourceRef: "Parashari D-2 Hora Liquidity Distribution",
    topic: "wealth",
    subTopic: "d2_hora_sun_moon",
    title: "D-2 Hora Chart: Sun Hora (Self-Earned Enterprise) vs Moon Hora (Collaborative Wealth)",
    chunkContent:
      "Parashari D-2 Hora splits signs between Leo (Sun Hora — wealth through leadership, government, solo enterprise, active effort) and Cancer (Moon Hora — wealth through networks, public goodwill, empathy, partnership). Benefics in Moon Hora and malefics/action lords in Sun Hora generate balanced liquidity.",
    conditions: {
      planets: ["Sun", "Moon"],
      vargas: ["D2"],
      keywords: ["d2", "hora chart", "sun hora", "moon hora", "wealth channel"],
    },
  },
  {
    id: "nadi_064_chandra_yoga_sunapha_anapha",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 37 Lunar Yogas",
    topic: "general",
    subTopic: "sunapha_anapha_durudhara",
    title: "Lunar Support Yogas (Sunapha, Anapha & Durudhara) Flank Strength",
    chunkContent:
      "Unlike Sun, Rahu, and Ketu, when Mars, Mercury, Jupiter, Venus, or Saturn occupy the 2nd sign from Moon (Sunapha — self-acquired assets & fame), 12th sign from Moon (Anapha — poise, health & generosity), or BOTH 2nd and 12th (Durudhara — abundant executive protection), the mind enjoys resilient stability across life transitions.",
    conditions: {
      houses: [2, 12],
      planets: ["Moon"],
      keywords: ["sunapha", "anapha", "durudhara", "moon yogas", "wealth"],
    },
  },
  {
    id: "nadi_065_veshi_vashi_ubhayachari",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 38 Solar Flank Yogas",
    topic: "career",
    subTopic: "solar_veshi_vashi_ubhayachari",
    title: "Solar Support Yogas (Veshi, Vashi & Ubhayachari) for Career Stamina",
    chunkContent:
      "Non-luminary, non-nodal planets in the 2nd from Sun (Veshi — steady eloquence & discernment), 12th from Sun (Vashi — persuasive grace & loyalty), or both (Ubhayachari — broad leadership and balanced constitution) reinforce the Solar backbone of the horoscope during Sun-dominant career decades.",
    conditions: {
      houses: [2, 12],
      planets: ["Sun"],
      keywords: ["veshi", "vashi", "ubhayachari", "sun yoga", "leadership"],
    },
  },
  {
    id: "nadi_066_badhaka_sthana_remedies",
    tradition: "Parashari",
    sourceRef: "Phaladeepika & Scientific Hindu Astrology Badhaka",
    topic: "remedies",
    subTopic: "badhaka_remediation",
    title: "Badhaka Sthana Identification & Neutralizing Friction Without Suppression",
    chunkContent:
      "Identify Badhakesh cleanly by Lagna Modality: 11th lord for Movable (Aries/Cancer/Libra/Capricorn), 9th lord for Fixed (Taurus/Leo/Scorpio/Aquarius), 7th lord for Dual (Gemini/Virgo/Sagittarius/Pisces). When Badhakesh occupies Kendras/6/8 or runs its Dasha, unexplained stalls arise—harmonized gently by propitiating the Badhaka house deity, donating its articles, and avoiding rigid attachment.",
    conditions: {
      houses: [7, 9, 11],
      keywords: ["badhaka", "badhakesh", "obstruction", "chara lagna", "sthira lagna", "dual lagna"],
    },
  },
  {
    id: "nadi_067_guru_mangala_ethical_drive",
    tradition: "Parashari",
    sourceRef: "BPHS & B.V. Raman 300 Important Combinations",
    topic: "career",
    subTopic: "guru_mangala_yoga",
    title: "Guru-Mangala Yoga: Righteous Courage, Strategic Action & Moral Leadership",
    chunkContent:
      "Jupiter in conjunction or mutual aspect with Mars forms Guru-Mangala Yoga—uniting Mars's decisive initiative with Jupiter's wisdom, dharma, and protective breadth. Particularly auspicious in Fire or Water Kendras/Trikonas, empowering leaders, engineers, jurists, surgeons, and principled entrepreneurs.",
    conditions: {
      planets: ["Jupiter", "Mars"],
      keywords: ["guru mangala", "jupiter mars", "courage", "righteous", "engineering", "leadership"],
    },
  },
  {
    id: "nadi_068_subha_mala_parvata_yogas",
    tradition: "Parashari",
    sourceRef: "B.V. Raman 300 Important Combinations",
    topic: "general",
    subTopic: "parvata_kahala_chamara",
    title: "Parvata, Kahala & Chamara Rajayogas of Dignified Benefic Support",
    chunkContent:
      "Parvata Yoga arises when benefics occupy Kendras while 6th/8th are empty or occupied purely by benefics—conferring enduring charity and eminence; Kahala Yoga forms when 4th and 9th lords sit in mutual Kendras with a strong Lagna lord—granting bold authority; Chamara Yoga forms with exalted/aspecting benefics on Lagna/7th/9th/10th.",
    conditions: {
      houses: [1, 4, 6, 7, 8, 9, 10],
      keywords: ["parvata yoga", "kahala yoga", "chamara yoga", "raman 300", "rajayoga"],
    },
  },
  {
    id: "nadi_069_sub_period_bphs_5_fold_relation",
    tradition: "Parashari",
    sourceRef: "BPHS Dasha Antardasha Relationship Rules",
    topic: "dasha",
    subTopic: "md_ad_mutual_axis",
    title: "Mahadasha–Antardasha Mutual Axis (6/8, 2/12, 5/9, 3/11, 1/7) Law",
    chunkContent:
      "To predict whether an Antardasha flows smoothly or challenges the native inside a Mahadasha, measure the natal house distance from MD lord to AD lord: 5/9 (Trikona) and 3/11 (Upachaya) deliver effortless amplification; 1/1 and 1/7 drive direct joint action; 2/12 (Dwirdwadasha) and 6/8 (Shadashtaka) demand structural adaptation, unexpected pivots, and humility before results consolidate.",
    conditions: {
      dashas: ["Vimshottari"],
      keywords: ["antardasha", "shadashtaka", "6/8", "2/12", "5/9", "md ad relationship"],
    },
  },
  {
    id: "nadi_070_karmic_house_4_8_12_moksha",
    tradition: "Parashari",
    sourceRef: "Moksha Trikona (4-8-12) Spiritual Synthesis",
    topic: "spirituality",
    subTopic: "moksha_trikona_4_8_12",
    title: "Moksha Trikona (Houses 4, 8, 12): Inner Sanctuary, Occult Research & Liberation",
    chunkContent:
      "Just as 1-5-9 govern Dharma, 2-6-10 Artha, and 3-7-11 Kama, houses 4-8-12 form the Moksha Trikona. Heavy planetary weight here turns a native away from shallow applause toward psychology, healing, inner peace, research, or overseas service—delivering profound contentment once worldly comparisons settle.",
    conditions: {
      houses: [4, 8, 12],
      keywords: ["moksha trikona", "4 8 12", "dharma artha kama", "purushartha", "liberation"],
    },
  },
  {
    id: "nadi_071_d1_lagna_varga_bala",
    tradition: "Divisional",
    sourceRef: "CoCR Divisional Confirmation Rule",
    topic: "general",
    subTopic: "cocr_4_step_verification",
    title: "Chain-of-Classical-Reasoning (CoCR): 1 D1 -> 2 Strength -> 3 Varga -> 4 Timing",
    chunkContent:
      "Every valid Jyotish judgment executes four mandatory checks sequentially: Step 1 inspect D1 houses/lords and Bhava Chalit shifts; Step 2 check Shadbala, Avasthas, Panchada Maitri, Combustion, and SAV/BAV capacity; Step 3 confirm fruition in relevant Varga (D9 overall/marriage, D10 career, D7 progeny, D24 study, D4 home); Step 4 cross-check Dasha + Double Transit + Gochara Vedha.",
    conditions: {
      vargas: ["D1", "D4", "D7", "D9", "D10", "D24"],
      keywords: ["methodology", "predictive rule", "varga confirmation", "timing", "shadbala", "double transit"],
    },
  },
  {
    id: "nadi_072_marriage_spouse_7th_from_moon_venus",
    tradition: "Parashari",
    sourceRef: "Triple Reference Marriage Audit (Lagna, Moon, Karaka)",
    topic: "marriage",
    subTopic: "moon_venus_7th_cross_check",
    title: "Evaluating 7th From Moon & Karaka Alongside 7th From Lagna",
    chunkContent:
      "Even if D1 Lagna's 7th house appears quiet, always check the 7th from Natal Moon (emotional expectations of a partner) and the 7th from Venus/Jupiter (sensual or dharmic compatibility). Harmony across all three axes forecasts steady warmth; dissonance between Lagna 7th and Moon 7th signals differing outer vs emotional partner needs.",
    conditions: {
      houses: [7],
      planets: ["Moon", "Venus", "Jupiter"],
      keywords: ["7th from moon", "7th from venus", "emotional spouse", "marriage compatibility"],
    },
  },
  {
    id: "nadi_073_foreign_d12_9th_rahu_education",
    tradition: "Parashari",
    sourceRef: "Higher Study Abroad & 9th/12th Axis",
    topic: "education",
    subTopic: "foreign_education_combinations",
    title: "Study Abroad & Global Scholarships: 4th/5th/9th/12th Links + Rahu",
    chunkContent:
      "Relocating overseas for university or postgraduate research aligns cleanly when 4th lord (residence) or 5th/9th lord connects with the 9th or 12th houses under Rahu or Moon influence, corroborated by D-24 Siddhamsa and D-4 Chaturthamsha mobility.",
    conditions: {
      houses: [4, 5, 9, 12],
      planets: ["Rahu", "Moon", "Jupiter"],
      vargas: ["D4", "D24"],
      keywords: ["study abroad", "foreign education", "scholarship", "university", "visa"],
    },
  },
  {
    id: "nadi_074_bhava_sandhi_weakness_fix",
    tradition: "Parashari",
    sourceRef: "Bhava Madhya Peak vs Bhava Sandhi Edge",
    topic: "general",
    subTopic: "bhava_madhya_vs_sandhi",
    title: "Bhava Madhya Peak Power vs Bhava Sandhi Transitional Junction",
    chunkContent:
      "In Sripati Paddhati, the Bhava Madhya is the energetic heart of a house where a planet radiates peak house results, whereas the Bhava Sandhi marks the junction separating adjacent houses. A planet positioned within 1–3 degrees of a Sandhi acts hesitantly or splits its delivery between two adjacent life departments until strengthened by mature Dashas.",
    conditions: {
      keywords: ["bhava madhya", "bhava sandhi", "sripati", "cusp degree", "weak planet"],
    },
  },
  {
    id: "nadi_075_saturn_slow_mature_wealth",
    tradition: "Parashari",
    sourceRef: "Saturn Delayed-Release Prosperity Rule",
    topic: "wealth",
    subTopic: "saturn_delayed_consolidation",
    title: "Saturn's Principle: Delay Never Equals Denial When Ethically Compounded",
    chunkContent:
      "Wherever Saturn sits, aspects, or rules in a horoscope, rewards arrive after sustained testing, structural discipline, and humble apprenticeship—especially consolidating post-Age 30-36. Saturn rewards steady systems, compounding equity, real assets, legal precision, and institutional patience far more than overnight speculation.",
    conditions: {
      planets: ["Saturn"],
      keywords: ["saturn delay", "not denial", "patience", "age 36", "compounding"],
    },
  },
  {
    id: "nadi_076_sun_moon_karaka_soul_mind",
    tradition: "Parashari",
    sourceRef: "BPHS Core Luminaries Synthesis",
    topic: "general",
    subTopic: "luminaries_balance",
    title: "Surya (Atma) & Chandra (Manas) Co-Evaluation in Chart Health & Confidence",
    chunkContent:
      "Luminaries act as the chart's dual battery: Sun governs vital immunity, conviction, father, and career radiance; Moon governs emotional resilience, adaptability, mother, and public popularity. When both Sun and Moon hold clean strength (D1/D9 + SAV >=28 in their houses), the native recovers from any crisis gracefully.",
    conditions: {
      planets: ["Sun", "Moon"],
      keywords: ["sun moon", "luminaries", "confidence", "emotional strength", "immunity"],
    },
  },
  {
    id: "nadi_077_mars_6th_property_litigation",
    tradition: "Parashari",
    sourceRef: "Mars in Kendra/6th/11th vs 4th/8th Dynamics",
    topic: "wealth",
    subTopic: "mars_land_energy",
    title: "Mars Dualities: Courage & Real Estate vs Impatience in Disputes",
    chunkContent:
      "Mars rules vitality, technical prowess, real estate, and siblings. Well-placed in 3rd, 6th, 10th, or 11th (or exalted Capricorn), it conquers adversaries and builds tangible assets; placed in 4th/8th or afflicted by Saturn-Rahu, real-estate paperwork and anger management merit conscious prudence.",
    conditions: {
      houses: [3, 4, 6, 8, 10, 11],
      planets: ["Mars"],
      keywords: ["mars", "real estate", "litigation", "anger", "courage", "siblings"],
    },
  },
  {
    id: "nadi_078_mercury_business_analytics",
    tradition: "Parashari",
    sourceRef: "Budha Commerce, Trade & Analytical Craft",
    topic: "career",
    subTopic: "mercury_commerce_logic",
    title: "Mercury Dominance: Commerce, Software, Advisory, Publishing & Market Acumen",
    chunkContent:
      "Mercury governs speech, double-entry accounting, logistics, contracts, writing, software architecture, and rapid learning. Strong Mercury in Kendra/Trikona or 2nd/11th with >=5 BAV favors independent consulting, digital commerce, finance, and technical mastery; afflicted by Ketu or Mars demands slowing down hasty written/spoken commitments.",
    conditions: {
      houses: [1, 2, 4, 5, 7, 9, 10, 11],
      planets: ["Mercury"],
      keywords: ["mercury", "commerce", "software", "business", "speech", "consulting", "writing"],
    },
  },
  {
    id: "nadi_079_venus_arts_hospitality_finance",
    tradition: "Parashari",
    sourceRef: "Shukra Aesthetics, Diplomacy & Wealth Flows",
    topic: "career",
    subTopic: "venus_vocation_luxury",
    title: "Venus Vocations: Luxury Retail, Design, Entertainment, Advisory & Treasury",
    chunkContent:
      "Beyond romance, Venus rules treasury management, diplomacy, media, fine arts, architecture, medicine/healing, and luxury hospitality. Dignified Venus (own/exaltation/Pushkara) attracts loyal clientele and generous financial inflow; afflicted by Saturn or Mars benefits from structured contracts before mixing friendship and finance.",
    conditions: {
      planets: ["Venus"],
      keywords: ["venus", "design", "luxury", "media", "finance", "arts", "diplomacy"],
    },
  },
  {
    id: "nadi_080_jupiter_teaching_counsel_finance",
    tradition: "Parashari",
    sourceRef: "Guru Grace, Law, Banking & Mentorship",
    topic: "career",
    subTopic: "jupiter_counsel_wisdom",
    title: "Jupiter Vocations: Executive Advisory, Law, Academia, Treasury & Holistic Coaching",
    chunkContent:
      "Jupiter (Brihaspati) bestows protective expansion wherever its 1st, 5th, 7th, and 9th glances fall. Strong Jupiter elevates careers in law, higher education, banking/asset stewardship, publishing, and spiritual/astrological guidance, transforming setbacks into moral authority.",
    conditions: {
      planets: ["Jupiter"],
      keywords: ["jupiter", "teaching", "law", "advisory", "banking", "grace", "wisdom"],
    },
  },
  {
    id: "nadi_081_d27_bhamsa_stamina",
    tradition: "Divisional",
    sourceRef: "D-27 Bhamsha Physical Strength & Endurance",
    topic: "health",
    subTopic: "d27_endurance_stamina",
    title: "D-27 Nakshatramsha (Bhamsha) for Physical Stamina, Recovery & Athletic Endurance",
    chunkContent:
      "D-27 reveals baseline physical vitality, recuperative power, and nervous stamina beneath D1 appearances. Mars, Sun, or strong benefics in D-27 Lagna/Kendras sustain heavy executive or athletic workloads, whereas fatigued D-27 Kendras underscore prioritized sleep hygiene and restorative breathwork.",
    conditions: {
      planets: ["Mars", "Sun"],
      vargas: ["D27"],
      keywords: ["d27", "stamina", "vitality", "endurance", "recovery", "energy"],
    },
  },
  {
    id: "nadi_082_tithi_born_mood_kriya",
    tradition: "Parashari",
    sourceRef: "Janma Panchanga Nitya Tithi & Vara Alignment",
    topic: "muhurta",
    subTopic: "janma_panchanga_temperament",
    title: "Janma Panchanga Blueprint: Birth Tithi Lord, Vara & Nakshatra Remedy Keys",
    chunkContent:
      "The native's Birth Tithi lord governs liquid wealth and relationships; Birth Vara lord governs physical vitality and daily rhythm; Birth Nakshatra lord initiates the starting Vimshottari Mahadasha and mental reflex; Birth Nitya Yoga links relationships and inner integration; Birth Karana stabilizes practical action completion. Strengthening weak birth-limb lords amplifies lifelong ease.",
    conditions: {
      keywords: ["janma panchanga", "birth tithi", "birth vara", "nitya yoga", "birth karana"],
    },
  },
  {
    id: "nadi_083_chandra_ashtakoota_rajju_vedha",
    tradition: "Parashari",
    sourceRef: "Kundli Milan Critical Safety Filters",
    topic: "marriage",
    subTopic: "rajju_vedha_dosha",
    title: "Rajju (5 Body Tiers) & Vedha (Incompatible Star Pairs) in Compatibility",
    chunkContent:
      "Among traditional Kundli Milan safeguards, identical Rajju (Siro, Kantha, Udara/Nabhi, Kati, Pada — especially same Aaroha/Avaroha direction) and mutually obstructing Vedha Nakshatra pairs warrant careful cross-checking against individual D9 health, 7th/8th strength, and partner Upapada Lagna before finalizing commitments.",
    conditions: {
      keywords: ["rajju", "vedha koota", "compatibility", "nakshatra match", "kundli milan"],
    },
  },
  {
    id: "nadi_084_d9_navamsha_prarabdha_scope",
    tradition: "Divisional",
    sourceRef: "Holistic D9 Navamsha Scope",
    topic: "general",
    subTopic: "d9_beyond_marriage",
    title: "D-9 Navamsha Beyond Marriage: Dharma, Prarabdha & Second-Half Flourishing",
    chunkContent:
      "Limiting D-9 Navamsha exclusively to marriage is an incomplete misconception: Navamsha represents the native's Prarabdha (destined fruit across wealth, career, health, character, and dharma), maturing noticeably from Age 32–36 onward. Even D-10 career peaks falter if planetary lords collapse into severe debility or 6/8/12 in D-9.",
    conditions: {
      vargas: ["D9", "D10"],
      keywords: ["navamsha", "d9", "prarabdha", "destiny", "second half of life"],
    },
  },
  {
    id: "nadi_085_d1_vs_d9_d10_career_lock",
    tradition: "Divisional",
    sourceRef: "Career Triangulation Law",
    topic: "career",
    subTopic: "d1_d9_d10_triangulation",
    title: "Three-Chart Career Lock: D-1 Promise, D-9 Fruit & D-10 Execution",
    chunkContent:
      "A true career breakthrough shows up across all three charts simultaneously: D-1 10th house/lord shows visible ambition; D-9 shows whether the native enjoys enduring honor and contentment from work; D-10 maps day-to-day colleagues, leadership rank, and promotion milestones during active Dashas.",
    conditions: {
      houses: [10],
      vargas: ["D1", "D9", "D10"],
      keywords: ["d1 d9 d10", "career triumph", "promotion", "job growth"],
    },
  },
  {
    id: "nadi_086_amk_vs_dk_career_spouse_balance",
    tradition: "Jaimini",
    sourceRef: "Chara Karaka Polarity Balance",
    topic: "marriage",
    subTopic: "dk_darakaraka_synthesis",
    title: "Darakaraka (DK) & 7th Axis Harmony: Partner Chemistry & Mutual Growth",
    chunkContent:
      "Darakaraka (the lowest-degree planet among the 7/8 Chara Karakas) personifies the spouse's core temperament and karma entering the native's life: Sun DK brings pride/integrity; Moon DK brings nurturing empathy; Mars DK brings fiery energy; Mercury DK brings witty intellect; Jupiter DK brings wisdom; Venus DK brings elegance; Saturn DK brings steady loyalty and slight age/maturity gap.",
    conditions: {
      keywords: ["darakaraka", "dk", "spouse personality", "chara karaka", "marriage"],
    },
  },
  {
    id: "nadi_087_putrakaraka_pk_5th_progeny",
    tradition: "Jaimini",
    sourceRef: "Jaimini Putrakaraka (PK) & 5th Lord Synergy",
    topic: "progeny",
    subTopic: "putrakaraka_children_intellect",
    title: "Putrakaraka (PK), 5th Lord & Jupiter Triad for Progeny & Creative Legacy",
    chunkContent:
      "Progeny timing and parent-child harmony synthesize Jaimini Putrakaraka (PK), the D1 5th house/lord, Jupiter (natural Putrakaraka), and the D-7 Saptamsha. Favorable trinal or Kendra links between PK and Atmakaraka/Lagna generate devoted, gifted children alongside creative fulfillment.",
    conditions: {
      houses: [5],
      planets: ["Jupiter"],
      vargas: ["D1", "D7"],
      keywords: ["putrakaraka", "pk", "children bond", "intellect", "5th lord"],
    },
  },
  {
    id: "nadi_088_upagrahas_gulika_mandi_shadow",
    tradition: "Parashari",
    sourceRef: "BPHS Ch. 3 & Prashna Marga Upagraha Impact",
    topic: "general",
    subTopic: "upagrahas_gulika_mandi",
    title: "11 Classical Upagrahas (Gulika, Mandi, Yamaghantaka, Kaalavela) Nuanced Grounding",
    chunkContent:
      "Solar (Dhuma, Vyatipata, Parivesha, Indrachapa, Upaketu) and Saturnine/Planetary Upagrahas (Gulika, Mandi, Kaalavela, Yamaghantaka, Ardhaprahara, Mrityu) act as subtle focal amplifiers inside the D1 bhavas they occupy: Yamaghantaka (Jupiter's shadow) uplifts wisdom/prosperity, whereas Gulika/Mandi intensify karmic seriousness, health diligence, or latent wealth transformation depending on their sign lord.",
    conditions: {
      keywords: ["upagraha", "gulika", "mandi", "yamaghantaka", "dhuma", "kaalavela", "shadow planet"],
    },
  },
  {
    id: "nadi_089_house_lord_conjunctions_3_planets",
    tradition: "Parashari",
    sourceRef: "Stellium (Tri-Graha / Chatur-Graha) Concentration",
    topic: "general",
    subTopic: "stellium_focus",
    title: "Planetary Stelliums (3+ Planets in One House): Hyper-Focused Life Arena",
    chunkContent:
      "When three or more planets cluster in one sign/house (Pravrajya or concentrated Rajayoga tendency), that single house pulls massive life energy—creating specialists rather than generalists. Inspect the house lord and whether benefics temper ego friction to determine mastery vs burnout in that domain.",
    conditions: {
      keywords: ["stellium", "3 planets", "4 planets", "conjunction", "pravrajya", "concentrated"],
    },
  },
  {
    id: "nadi_090_bhagyodaya_9th_age_rise",
    tradition: "Nadi",
    sourceRef: "9th House Lord Activation & Bhagyodaya Ages",
    topic: "career",
    subTopic: "bhagyodaya_fortune_timing",
    title: "Bhagyodaya Years (16, 22, 24, 28, 32, 36): When Native Fortune Unlocks",
    chunkContent:
      "Classical Jyotish correlates fortune rise (Bhagyodaya) to the natural maturation age of the 9th lord and 10th lord, alongside marriage or birth of a child (5th/7th triggers) when D9/D10 lords occupy or exchange with 9th/11th houses.",
    conditions: {
      houses: [9, 10, 11],
      keywords: ["bhagyodaya", "luck age", "rise", "breakthrough year", "destiny"],
    },
  },
  {
    id: "nadi_091_shodhya_pinda_nakshatra_transit",
    tradition: "Modern",
    sourceRef: "Ashtakavarga Shodhya Pinda Slow-Planet Trigger Law",
    topic: "ashtakavarga",
    subTopic: "shodhya_pinda_transit_trigger",
    title: "Slow Transit Hits on Shodhya Pinda Mod-27 Nakshatra & Its Navamsha Trines",
    chunkContent:
      "Once a planet's Shodhya Pinda is reduced modulo 27 (converting 0 to raw fallback or skipping reduction when zeroed), the resulting Nakshatra and its 10th/19th trinal stars form sensitive evolutionary switches. When slow transiting Saturn, Jupiter, or Rahu crosses any of those 3 stars, events specific to that planet crystallize unmistakably.",
    conditions: {
      planets: ["Saturn", "Jupiter", "Rahu"],
      keywords: ["shodhya pinda", "mod 27", "sensitive star", "slow transit", "nakshatra trines"],
    },
  },
  {
    id: "nadi_092_bav_plot_vastu_harmony",
    tradition: "Vastu",
    sourceRef: "Plot Purchase Direction (Lagna BAV + D4)",
    topic: "vastu",
    subTopic: "plot_direction_harmony",
    title: "Integrating Lagna BAV Best Compass Direction With Vastu Entrance Zones",
    chunkContent:
      "First select the general plot/sector facing using the highest directional total across the 4 elements of the 49-bindu Lagna BAV chart (East Fire, South Earth, West Air, North Water), then align the exact doorway inside that wall to its exalted Pada (e.g., E3/E4 Jayanta-Indra, N2-N5 Mukhya-Soma, S3/S4 Vitatha-Grihakshata, W3/W4 Sugriva-Pushpadanta) while checking D-4 happiness.",
    conditions: {
      houses: [4],
      vargas: ["D4"],
      keywords: ["plot purchase", "best direction", "land", "vastu entrance", "lagna bav"],
    },
  },
  {
    id: "nadi_093_vastu_kitchen_sleep_alignment",
    tradition: "Vastu",
    sourceRef: "Samarangana Daily Home Harmony",
    topic: "vastu",
    subTopic: "sleep_kitchen_orientation",
    title: "Practical Vastu Compliance: Sleeping Head Direction, Stove Facing & Brahmasthana",
    chunkContent:
      "Before attempting costly structural changes, verify three foundational habits: sleep with head toward South or East (aligning subtle polarity for restful deep sleep, never North); position cooking fires in South-East facing East; and keep North-East water/pooja spaces clean, bright, and free from heavy clutter or plumbing drains.",
    conditions: {
      keywords: ["sleeping direction", "kitchen", "head direction", "south east", "north east", "vastu compliance"],
    },
  },
  {
    id: "nadi_094_btr_sibling_property_milestones",
    tradition: "Modern",
    sourceRef: "Event-Anchored Birth Time Verification Checklist",
    topic: "btr",
    subTopic: "milestone_verification_btr",
    title: "BTR Event Checklist: Siblings (D3), Homes (D4), Education (D24), Marriage (D9) & Rise (D10)",
    chunkContent:
      "To validate doubtful birth minutes interactively, test past life events across multi-vargas: D-3 Lagna/3rd reflects elder/younger sibling count and gender; D-4 flags childhood relocations/home purchases; D-24 tracks graduation or subject shifts; D-9 traces marriage date; D-10 maps first job/promotion year via Vimshottari MD/AD/PD.",
    conditions: {
      vargas: ["D3", "D4", "D9", "D10", "D24"],
      keywords: ["birth time check", "verify time", "milestones", "siblings", "relocation", "btr"],
    },
  },
  {
    id: "nadi_095_daily_muhurta_personal_synthesis",
    tradition: "Parashari",
    sourceRef: "Composite Muhurta Scoring Protocol",
    topic: "muhurta",
    subTopic: "muhurta_signing_travel_launch",
    title: "Selecting Optimal Muhurta Windows for Signatures, Travel, Interviews & Investments",
    chunkContent:
      "Rank today's time windows cleanly in order: (1) Verify Personal Tarabala + Chandrabala + Moon BAV (>=4-5); (2) Exclude Rahu Kalam, Yamaganda, and Bhuloka Bhadra; (3) Match task planetary Karaka Hora (Mercury for commerce/interviews, Jupiter for wisdom/finance/signatures, Venus for arts/relationships, Sun/Mars for executive launches) with Shubh/Amrit/Labh Choghadiya or Abhijit.",
    conditions: {
      planets: ["Mercury", "Jupiter", "Venus", "Moon", "Sun"],
      keywords: ["best time today", "muhurta", "interview", "contract", "signature", "launch", "investment"],
    },
  },
  {
    id: "nadi_096_chakra_remedy_prana_breath",
    tradition: "Modern",
    sourceRef: "Svara Yoga & Subtle Pranayama Remediation",
    topic: "remedies",
    subTopic: "nadi_shodhana_svara",
    title: "Ida (Lunar Cooling) vs Pingala (Solar Action) Breath Balancing for Planetary Peace",
    chunkContent:
      "When Moon, Venus, or Vata restlessness spikes under tense Dashas or Ashtama Shani, regular alternate-nostril breathing (Nadi Shodhana / Anulom Vilom) harmonizes Ida and Pingala nadis, lowering reactivity before making career or relationship decisions.",
    conditions: {
      planets: ["Moon", "Saturn", "Rahu"],
      keywords: ["anxiety", "stress", "breathing", "pranayama", "svara", "mental peace"],
    },
  },
  {
    id: "nadi_097_retrograde_saturn_dharma_karma",
    tradition: "Nadi",
    sourceRef: "Nadi Vakri Saturn Re-Evaluation",
    topic: "career",
    subTopic: "retrograde_saturn_persistence",
    title: "Natal Retrograde Saturn in Career: Unconventional Path & Late-Phase Authority",
    chunkContent:
      "Natives with natal retrograde Saturn (Vakri Shani) rarely thrive blindly climbing rigid bureaucratic ladders early on; they experience self-testing around Age 28-36, often pivoting into independent consulting, systems architecture, teaching, or entrepreneurship where patience and original work command durable authority.",
    conditions: {
      planets: ["Saturn"],
      keywords: ["retrograde saturn", "vakri shani", "career", "age 36", "authority"],
    },
  },
  {
    id: "nadi_098_d60_lagna_boundary_warning",
    tradition: "Divisional",
    sourceRef: "Varga Sensitivity & Boundary Precision",
    topic: "btr",
    subTopic: "boundary_deg_cusp_guard",
    title: "Borderline Ascendant / D9 / D60 Degree Caution Within 0.5° of Sign Signs",
    chunkContent:
      "When D1 Lagna sits within ~0.5 degrees of 0° or 30° (Sandhi Rashi Junction) or D-9/D-10/D-60 Lagna shifts within +-2 minutes of birth time, avoid over-confident micro-predictions based solely on D-60 until cross-checked via three historical life events.",
    conditions: {
      vargas: ["D1", "D9", "D10", "D60"],
      keywords: ["cusp", "boundary", "borderline", "birth time error", "lagna sandhi"],
    },
  },
  {
    id: "nadi_099_multiple_dasha_convergence_rule",
    tradition: "Modern",
    sourceRef: "Tri-Dasha Probability Weighting",
    topic: "dasha",
    subTopic: "tri_dasha_confirmation",
    title: "Multi-Dasha Convergence Principle: Vimshottari + Yogini + Chara Confirmation",
    chunkContent:
      "Isolated indications from one Dasha system carry moderate certainty (~50%), whereas simultaneous signaling from Vimshottari, Yogini (36y), and Jaimini Chara Dasha—aligned with Jupiter-Saturn Double Transit on the relevant bhava—raises real-world manifestation probability dramatically.",
    conditions: {
      dashas: ["Vimshottari", "Yogini", "Chara"],
      keywords: ["multi dasha", "convergence", "probability", "timing", "when will"],
    },
  },
  {
    id: "nadi_100_compassionate_jyotish_counsel",
    tradition: "Modern",
    sourceRef: "Classical Astrological Ethics & Free Will",
    topic: "general",
    subTopic: "karma_purushartha_ethics",
    title: "Jyotish Ethics: Prarabdha Terrain vs Kriyamana Conscious Effort (Purushartha)",
    chunkContent:
      "Classical Jyotish is a torch in dark weather, never a prison sentence: charts reveal atmospheric terrain (Prarabdha), while conscious discipline, ethical work, gratitude, and practical remedies (Purushartha & Kriyamana) steer outcomes upward. Frame difficult Dashas with actionable preparation, calm clarity, and realistic timelines without fatalism.",
    conditions: {
      keywords: ["ethics", "free will", "fate", "karma", "prarabdha", "purushartha"],
    },
  },
];
