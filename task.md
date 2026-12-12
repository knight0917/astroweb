# Phase 21: Navneet Chitkara 3-Point BTR Verification Engine & Chatbot Integration

## Status: Complete & Verified (All 118 Tests Passing)
- **Trigger Keywords**: `chitkara-btr`, `umbilical-severance`, `rahu-cord`, `d9-moon-pranapada`, `d60-venus-pranapada`, `d60-ketu-dispositor`, `jaimini-rashi-drishti`, `btr-rectification-scanner`
- **Single Source of Truth**: Tracking phases and milestones for Phase 21.

---

## Phases & Milestones

- [x] **Phase 21.1: Core Chitkara BTR Triad & Jaimini Aspect Engine (`src/engine/btrEngine.ts`)**
  - [x] Implement `getJaiminiRashiDrishtiSigns(rashiIdx: number): number[]` (Chara, Sthira, Dvisvabhava aspects).
  - [x] Define `ChitkaraBtrTriadResult` and `ChitkaraRectificationCandidate` TypeScript interfaces.
  - [x] Implement `evaluateChitkaraBtrTriad(natalEphemeris: EphemerisResult)` computing C1 (D-9 Moon-PP), C2 (D-60 Venus-PP), and C3 (D-60 Ketu Dispositor Jaimini Rashi Drishti on D-60 Lagna).
  - [x] Implement `scanChitkaraRectificationCandidate(natalEphemeris: EphemerisResult, scanWindowMinutes: number, stepSeconds: number)` to locate optimal convergence timestamps.
  - [x] Integrate Chitkara triad telemetry into `generateBtrMasterSummary()` Section 73 dossier.

- [x] **Phase 21.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] Enhance rule `0V` in `src/engine/chatPrompt.ts` to instruct Acharya Jyotish AI on Chitkara 3-point BTR logic, Rahu umbilical metaphysics, and rectification deltas.
  - [x] Ensure full data flow of Chitkara BTR telemetry into the system instruction generated for Gemini and OpenRouter.

- [x] **Phase 21.3: Chatbot UI & Instant Interceptor Integration (`src/components/AstroChatbot.tsx`)**
  - [x] Enhance fast regex interceptor for birth moment inquiries to render Chitkara 3-point scorecard and candidate rectified time.
  - [x] Add interactive Chitkara BTR chips for single-click verification.

- [x] **Phase 21.4: Automated Test Suite & Production Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 118 testing C1, C2, C3 calculations and the timeline rectification scanner.
  - [x] Run `npm test` to verify all 118 tests pass.
  - [x] Run `npx tsc --noEmit` to verify zero TypeScript errors.
  - [x] Run `npm run build` to verify production Next.js build compilation.

---

# Phase 22: Lunar Astro Name Vibrational Energy, Astro-Phonetics & Parashara Planetary Maturation Ages (Deepanshu Giri)

## Status: Complete & Verified (All 119 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `lunar-astro-name-energy`, `astro-phonetics`, `planetary-maturation-ages`, `retrograde-saturn-36`, `vak-siddhi`, `deepanshu-giri-rules`, `vriksha-parihara`
- **Single Source of Truth**: Tracking phases and milestones for Phase 22.

---

## Phases & Milestones

- [x] **Phase 22.1: Lunar Astro Name Vibrational Energy Engine (`src/engine/lunarAstroNameEnergy.ts`)**
  - [x] Implement morphological & phonetic root tokenizer (handling prefixes `Pri-`, `Al-`, `Rav-`, `Sach-`, suffixes `-inder`, `-preet`, and signature archetypes like `Aniket`, `Sonal`).
  - [x] Implement `analyzeNameVibrationalEnergy(name: string): NameVibrationalProfile` (horoscope-free planetary frequency, psychology, relationship vulnerability, and predicted chart placements).
  - [x] Implement `evaluateChartNameCongruence(name: string, ephemeris: EphemerisResult): ChartNameCompatibility` (chart-to-name resonance audit against Lagna, Moon, 7th lord, and Atmakaraka).

- [x] **Phase 22.2: Parashara Planetary Maturation Ages & Retrograde Dynamics (`src/engine/planetaryAgeActivation.ts`)**
  - [x] Implement BPHS Ch. 45 & Phaladeepika natural planetary age intervals (Jupiter 16/32, Sun 21-22, Moon 23-24, Venus 25-27, Mars 28-31, Mercury 32-35, Saturn 36-42, Rahu 42-47, Ketu 48-54).
  - [x] Implement Retrograde Inversion logic for Age 36 (Retrograde Saturn triggering career upheaval, life pivot, and purva-janma karmic restructuring).
  - [x] Connect with Vak Siddhi (astrological intuition) and Kadali (banana tree) Jupiterian botanical remedy.

- [x] **Phase 22.3: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] Add Rule `0W` in `src/engine/chatPrompt.ts` detailing Lunar Astro Name Vibration and Retrograde Saturn Age 36 protocols.
  - [x] Inject Section 79 (Lunar Astro Name Energy & Maturation Age Dossier) into `generateChatSystemContext()` in `src/engine/chatContext.ts`.
  - [x] Add regex interceptors in `src/components/AstroChatbot.tsx` for instantaneous name & age answers.

- [x] **Phase 22.4: Interactive UI Deck Integration (`src/components/NumerologyView.tsx`)**
  - [x] Add interactive Name Frequency Tester allowing users to test any name's energetic composition with lecture presets.
  - [x] Add Chronological Planetary Age Timeline with active age highlighter and Retrograde Saturn age 36 badge.

- [x] **Phase 22.5: Automated Test Suite & Production Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 119 covering name phonetic tokenization, vibrational profiling, and Age 36 retrograde calculations.
  - [x] Run `npm test` to verify all 119 tests pass.
  - [x] Run `npx tsc --noEmit` to verify zero TypeScript errors.
  - [x] Run `npm run build` to verify production Next.js build compilation.

---

# Phase 23: Rashi Tulya Navamsha (RTN) Strictly 9 Classical Planets Isolation

## Status: Complete & Verified (All 120 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `rtn-overlay`, `classical-9-planets`, `rtn-subplanet-exclusion`, `rashi-tulya-navamsha`
- **Single Source of Truth**: Tracking Phase 23.

---

## Phases & Milestones

- [x] **Phase 23.1: Engine & Component Strict 9-Planet Filtration (`src/engine/rashiTulyaNavamsha.ts` & `src/components/ShodashavargaView.tsx`)**
  - [x] In `src/engine/rashiTulyaNavamsha.ts`: Guarantee `evaluateRashiTulyaNavamsha` strictly processes only the 9 classical planets (`Sun`, `Moon`, `Mars`, `Mercury`, `Jupiter`, `Venus`, `Saturn`, `Rahu`, `Ketu`), excluding sub-planets, upagrahas, and modern outer planets.
  - [x] In `src/components/ShodashavargaView.tsx`: Filter `d1Chart.houseOccupants` in RTN mode to strictly the classical 9 planets (`!p.isUpagraha && CLASSICAL_9_PLANETS.has(p.name)`).
  - [x] Filter `rtnHouseOccupants` and `crossVargaConjunctions` to strictly classical 9 planets.
  - [x] Filter the RTN Manifestation Placements Table strictly to classical 9 planets.

- [x] **Phase 23.2: Automated Regression Verification (`tests/engine.test.mjs`)**
  - [x] Added Subtest 120 verifying RTN engine and D1 chart projection strictly contain 9 classical planets and zero upagrahas/modern planets.
  - [x] Ran `npm test` to verify 120/120 tests pass.
  - [x] Ran `npx tsc --noEmit` to verify 0 type errors.
  - [x] Ran `npm run build` to verify Next.js production build succeeds.

---

# Phase 24: Deepanshu Giri D1 Lagna Lord in D10 (Dashamsha) & Workplace Surroundings Audit & Enhancement

## Status: Complete & Verified (All 121 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `lagnadhipati-d10`, `dashamsha-karma-field`, `d1-tenth-house-surroundings`, `deepanshu-giri-d10`, `neecha-d10-toil`, `modi-indira-knrao-benchmarks`
- **Single Source of Truth**: Tracking Phase 24.

---

## Phases & Milestones

- [x] **Phase 24.1: Core Engine Audit & Deepanshu Giri Full-Spectrum Enhancement (`src/engine/careerJobBusiness.ts`)**
  - [x] Implement `d1TenthHouseSurroundings` modeling physical surroundings & industry environment from D1 10th house/lord.
  - [x] Update all 12 sign archetypes with exact Deepanshu Giri nuances (Aries field/ego clashes, Taurus early wealth, Gemini multi-income, Cancer coastal/coworker caution, Leo VIP/anti-orders, Virgo CA/fixer, Libra marriage/female partnership, Scorpio secret/unpredicted domain fame, Sagittarius ethics/enforcement, Capricorn politicians/grassroots, Aquarius behind-closed-doors/office politics, Pisces night hours/detached daydreaming caveat).
  - [x] Enhance Debilitation (Neecha) in D10 with chronic dissatisfaction, delayed proportional credit, and physical fatigue/health drain dynamics.
  - [x] Add Historical Benchmark Detection (Narendra Modi, Indira Gandhi, K.N. Rao, Amit Shah).

- [x] **Phase 24.2: UI Deck Enhancement (`src/components/ShodashavargaView.tsx`)**
  - [x] Render D1 10th House Physical Surroundings vs D10 Operational Demeanor distinction card.
  - [x] Render Historical Benchmark badge when chart patterns match notable leaders.

- [x] **Phase 24.3: Chatbot Prompt & Context Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] Add Rule `0X` to `src/engine/chatPrompt.ts` instructing Acharya AI on Deepanshu Giri's D-1 Lagna Lord in D10 & workplace surroundings law.
  - [x] Update Section 31 in `src/engine/chatContext.ts` with enhanced D10 telemetry and physical workplace surroundings.

- [x] **Phase 24.4: Automated Test Suite & Production Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 121 verifying D1 10th house surroundings, 12 sign archetypes, modalities, debilitation, and historical benchmark matching.
  - [x] Verify `npm test` passes (all 121 tests).
  - [x] Verify `npx tsc --noEmit` clean.
  - [x] Verify `npm run build` succeeds.

---

# Phase 25: Paka Lagna (Operating Self), Annual House Progression (Varsha Chakra), Rahu-Ketu Nuclear Bomb Effect, Trikona Resonance & 9th House Bhagyodaya

## Status: Complete & Verified (All 122 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `paka-lagna`, `operating-self`, `annual-house-progression`, `varsha-chakra`, `nuclear-bomb-effect`, `rahu-ketu-squares`, `trikona-resonance`, `bhagyodaya-9th-house`, `graha-udaya-12year`, `kroora-shubha-delivery`, `planetary-returns`
- **Single Source of Truth**: Tracking Phase 25 implementation across core engine, UI deck, chatbot prompt/context, and test suite.

---

## Phases & Milestones

- [x] **Phase 25.1: Core Paka Lagna & Annual House Progression Engine (`src/engine/annualHouseProgression.ts`)**
  - [x] Implement `calculatePakaLagnaProfile(ephemeris)` mapping core identity (1st house/sign/lord) vs operating self (Lagnesha house & sign) with 12 Kalapurusha archetypes, sign dignities, and behavioral execution traits.
  - [x] Implement `calculateAnnualHouseProgression(ephemeris, birthDate, targetDateOrAge)` calculating active house via $N$-th life year formula $((Y - 1) \pmod{12}) + 1$, 12-year cycle count, and 3-factor hierarchy (Resident planets -> Sign & Lord -> Drishti).
  - [x] Implement `detectRahuKetuNuclearBombEffect(activeHouse, ephemeris)` flagging high-intensity transformational years when active house aligns with Rahu-Ketu axis or square aspects (4th/10th / Kendra from nodes).
  - [x] Implement `calculateTrikonaResonance(activeHouse, ephemeris)` calculating simultaneous trine activation (Dharma 1-5-9, Artha 2-6-10, Kama 3-7-11, Moksha 4-8-12) and Houses 5 & 9 auspicious protection.
  - [x] Implement `calculateBhagyodayaTiming(ephemeris)` evaluating 9th house 4-pillar audit (resident planets, sign, 9th lord placement & dignity, incoming Drishti) to determine primary fortune rise age.
  - [x] Implement `calculateGrahaUdayaTimeline(ephemeris, targetAge)` providing base natural activation ages + 12-year addition waves ($Base + 12 \times k$) for all 9 Grahas.
  - [x] Implement `calculatePlanetaryReturns(birthDate, ephemeris, targetDate)` calculating Solar, Lunar, Jupiter (12y), Saturn (30y), and Rahu-Ketu (18.5y) return milestones.
  - [x] Implement `generateAnnualActivationMasterSummary(ephemeris, birthDate, targetDate)` generating unified analysis payload.

- [x] **Phase 25.2: UI Deck Integration (`src/components/DashaView.tsx`)**
  - [x] Add dual-tab switcher: "Vimshottari Dasha (120 Years BPHS)" and "Annual House & Paka Lagna (वर्ष चक्र, पाक लग्न व भाग्योदय)".
  - [x] Build interactive Age/Year selector with real-time reactive calculations.
  - [x] Render Core Identity vs Paka Lagna Operating Self card with Kalapurusha archetypes.
  - [x] Render Current Annual House Activation card with 3-tier hierarchy & Kroora vs Shubha delivery badge.
  - [x] Render "Nuclear Bomb" Effect warning banner when active house is on Rahu-Ketu axis or square.
  - [x] Render Simultaneous Trikona Resonance card showing energized trines and karmic protection.
  - [x] Render 9th House Bhagyodaya & Graha Udaya (+12 Year Recurring Waves) matrix.
  - [x] Render Planetary Returns timeline card.

- [x] **Phase 25.3: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] Add Rule `0Y` to `src/engine/chatPrompt.ts` instructing Acharya Jyotish AI on Paka Lagna, Annual House Progression, Nuclear Bomb Rahu-Ketu squares, Trikona Resonance, and Bhagyodaya.
  - [x] Inject Section 80 into `generateChatSystemContext()` in `src/engine/chatContext.ts` providing full telemetry.
  - [x] Add Interceptor 17 in `src/components/AstroChatbot.tsx` for immediate queries regarding annual house, paka lagna, bhagyodaya, and nuclear bomb years.

- [x] **Phase 25.4: Automated Test Suite & Production Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 122 validating Paka Lagna, Annual House calculation, Rahu-Ketu Nuclear Bomb detection, Trikona resonance, Bhagyodaya timing, and 12-year Graha Udaya addition rules.
  - [x] Verify `npm test` passes 122/122 test suites.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` production compilation succeeds.

---

# Phase 26: Deepanshu Giri Navamsha Secrets (RTN Dusthana Afflictions, D1 Confirmation Law & D9 Sun Age Activation System)

## Status: Complete & Verified (All 123 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `rashi-tulya-navamsha`, `rtn-dusthana-suffering`, `rtn-6th-8th-12th`, `d1-d9-confirmation`, `d9-sun-age-activation`, `navamsha-timing-system`, `lunar-astro-navamsha`
- **Single Source of Truth**: Tracking Phase 26 implementation across core engine, UI deck, chatbot prompt/context, and test suite.

---

## Phases & Milestones

- [x] **Phase 26.1: Core RTN Dusthana Affliction & D9 Age Activation Engine (`src/engine/rashiTulyaNavamsha.ts`)**
  - [x] Implement `RtnDusthanaAffliction` interface & `evaluateRtnDusthanaAfflictions(natalEphem)` computing all planets in RTN Houses 6, 8, 12 with solvability classification (6th: solvable via effort; 8th: chronic/unsolvable shocks; 12th: financial waste/losses).
  - [x] Implement planet-specific karakatwa suffering breakdowns for Venus, Jupiter, Mars, Mercury, Sun, Moon, Saturn, Rahu, Ketu.
  - [x] Implement `crossConfirmD1InD9(natalEphem, rtnAfflictions)` implementing Deepanshu Giri's D1-D9 Confirmation Law ("Whatever is seen in D1 must be confirmed in D9 to materialize").
  - [x] Implement `calculateNavamshaAgeActivation(natalEphem, targetAge)` providing strictly D9 Sun (Surya) house activation ages (H1: 27, H2: 25, H4: 26, H6: 23 & 35, H8: 22 & 34, H12: 12 & 36) with the Age 34 loan/health drain case dynamic.
  - [x] Implement `matchLunarAstroNavamshaCaseStudies(natalEphem)` detecting Cancer Lagna Venus-Rahu H8, Aquarius Lagna Sun-Venus H6, and Leo Lagna Saturn-Mercury H6.

- [x] **Phase 26.2: UI Deck Enhancement in `src/components/ShodashavargaView.tsx`**
  - [x] Add RTN Dusthana Suffering & Affliction Card in RTN mode displaying 6th/8th/12th house planets, affected karakas, and solvability badge.
  - [x] Add D1 Confirmation Status Pill indicating whether RTN afflictions are mirrored in D1.
  - [x] Add Navamsha Age Activation Timing System Card showing D9 Sun house placement and active/upcoming activation ages.
  - [x] Add Lunar Astro Navamsha Benchmark Case Match Card when lecture archetypes are detected.

- [x] **Phase 26.3: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] Add Rule `0Z` in `src/engine/chatPrompt.ts` instructing Acharya Jyotish AI on Deepanshu Giri's D1-D9 Confirmation Law, RTN Dusthana Suffering, and D9 Sun Activation Ages.
  - [x] Enhance Section 69 in `src/engine/chatContext.ts` with RTN Dusthana suffering breakdown and Navamsha age activation timeline with dynamic native age.
  - [x] Upgrade Interceptor 11 and add Interceptor 18 in `src/components/AstroChatbot.tsx` for immediate queries regarding RTN suffering, D1-D9 confirmation, and Navamsha age activation.

- [x] **Phase 26.4: Automated Test Suite & Production Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 123 verifying RTN Dusthana calculation, karakatwa suffering, D1 confirmation logic, and Navamsha D9 Sun activation ages.
  - [x] Verify `npm test` passes all 123 tests.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` production compilation succeeds.

---

# Phase 27: Medhaj Astro Sessions 52–60 (Planetary Transits, Somatic Sade Sati, Contact Overlays & Generational Telemetry)

## Status: Complete & Verified (All 124 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `medhaj-gochara`, `sun-torchlight-script`, `moon-mental-transit`, `venus-morning-evening-star`, `mars-transit-desire-aspects`, `jupiter-hemispheres`, `guru-shani-20year-cycle`, `kharmas-logic`, `somatic-sade-sati`, `kantaka-shani-7th`, `saturn-transit-arudha-lagna`, `inverted-nodal-return-9year`, `nodal-helix`, `outer-planets-generational-transits`
- **Single Source of Truth**: Tracking Phase 27 implementation across core engine, UI deck, chatbot prompt/context, and test suite.

---

## Phases & Milestones

- [x] **Phase 27.1: Core Medhaj Astro Gochara Engine (`src/engine/medhajGochara.ts`)**
  - [x] Implement Session 52 (Sun): "Torchlight & Script" Rule (house occupied = environment; 2nd house = torchlight focus & Kalapurusha script) + 6th/7th/8th Chesthabala retrogression trigger + Rama/Dharma archetypes.
  - [x] Implement Session 53 (Moon): Pragmatic Krishna logic vs Rama moral law + 12-house mental state transit matrix (H1 to H12).
  - [x] Implement Session 54 (Venus): Morning vs Evening Star (ancestor daytime vs nocturnal support) + Sanjeevani Vidya / Parashurama + 4 Natal Contact Overlays (Moon, Mars, Mercury, Ketu).
  - [x] Implement Session 55 (Mars): 4th, 7th, 8th special transit desire aspects (occupied house = aggressive burst, aspected houses = acute urgency/desire) + 5 Contact Overlays (Sun, Mercury, Moon, Rahu, Ketu).
  - [x] Implement Session 56 (Jupiter): Inner (1–7) vs Outer (8–12) Hemispheres + Universal Expansion Rule + Guru-Shani 20-Year Great Cycle ("Abode of God") + Kharmas detection (Sun in Sagittarius/Pisces).
  - [x] Implement Sessions 57 & 58 (Saturn): 3 Somatic/Anatomical Sade Sati phases (12th: head/neck mental; 1st: heart/chest emotional; 2nd: feet/legs physical) + 7th Kantaka from Moon/Lagna + 3-cycle 90y foundation + 15y opposition trigger + Saturn over Arudha Lagna (AL).
  - [x] Implement Session 59 (Rahu-Ketu): 9-Year Inverted Nodal Returns (Ages 9, 27, 45; Age 27 life pivot) + 42–48 & 48–52 active spans + Karmic Helix (Ketu tail contraction vs Rahu head magnification) + Kala Sarpa commitment & Shiva remedy.
  - [x] Implement Session 60 (Outer Planets): Uranus (~7y, Aries resonance, sudden lightning breakthroughs/tech disruptions), Neptune (~14y, Pisces resonance, 4D reality, spiritual surrender vs deception on Moon), Pluto (~12–20+y, institutional resets) + hard natal aspects.
  - [x] Implement `generateMedhajGocharaMasterReport(natalEphem, transitEphem, birthDate, targetDate)`.

- [x] **Phase 27.2: UI Deck Integration (`src/components/DashaView.tsx` / `TransitGocharaDeck`)**
  - [x] Add Medhaj Astro Transit Masterclass interactive cards.
  - [x] Render Sun Torchlight, Moon Mental State, Venus Morning/Evening Star ancestral shield, Mars Desire Aspects, Jupiter Hemispheres, Somatic Sade Sati, Saturn over AL, Inverted Nodal Returns, and Generational Outer Planet telemetry.

- [x] **Phase 27.3: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] Add Rule `0AA` in `src/engine/chatPrompt.ts` covering Medhaj Astro Gochara protocols.
  - [x] Inject Section 81 into `src/engine/chatContext.ts` with live Medhaj Gochara master telemetry.
  - [x] Add Interceptor 20 in `src/components/AstroChatbot.tsx` for fast transit query resolution.

- [x] **Phase 27.4: Automated Test Suite & Production Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 124 verifying all 9 sessions, edge cases, returns, overlays, aspects, and master report.
  - [x] Verify `npm test` passes all 124 tests.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` production compilation succeeds.

---

# Phase 28: Medhaj Astro Sessions 68, 69 & 70 (Sun-Saturn Conjunction, 12th from Jupiter/Ketu Age 25, Mars 10th House Age 33, 8/12 Manglik Yoga & 5 Geometric Sambandhas)

## Status: Complete & Verified (All 125 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `sun-saturn-conjunction`, `age-33-activation`, `father-son-divergence`, `lower-degree-dominance`, `good-fame-vs-defame`, `shatru-hanta-aspects`, `twelfth-from-jupiter-ketu`, `age-25-activation`, `fixed-deposit-rule`, `disputed-neighbor-rule`, `mars-activation-28`, `mars-tenth-house-33`, `manglik-yoga-8-12`, `scorpio-mars-health-caution`, `five-geometric-sambandhas`
- **Single Source of Truth**: Tracking Phase 28 implementation across core engine, UI deck, chatbot prompt/context, and test suite.

---

## Phases & Milestones

- [x] **Phase 28.1: Core Medhaj Astro Activation Engine (`src/engine/medhajActivation.ts`)**
  - [x] Implement Session 68 (Sun-Saturn Conjunction): Exact longitude separation, Lower Degree Dominance (sets direction/tone), Good Fame (Saturn in Libra, Capricorn, Aquarius) vs Bad Fame/Scandal (Saturn in Aries, Leo), Age 33 (32–33rd year) fateful house trigger, father-son plateau vs takeoff, and 6th House Shatru Hanta with aspect modifiers (Jupiter, Rahu, Ketu).
  - [x] Implement Session 69 (Jupiter & Ketu 12th House Activation at Age 25): Calculate 12th from natal Jupiter and 12th from natal Ketu, Age 25 (24–25th year) activation window, 12th lord dignity audit (Kendras/Trikonas relative to 12th = constructive foreign/investment vs dusthana = loss/hospital/confinement), Fixed Deposit Rule (2nd Lord in 12th in Sthira Fire sign), and Disputed Neighbor Rule (Mars in 3rd Gemini afflicted by Rahu/Saturn).
  - [x] Implement Session 70 (Mars Activation, 8/12 Manglik Yoga & 5 Geometric Sambandhas): Mars Age 27–28 activation, 10th House from Mars Age 33 (32–33rd year) professional karma activation, 8 out of 12 Manglik Yoga Rule (converting Kuja Dosha to beneficial Yoga in Fire signs, Earth signs/Bhumi Putra, own signs, and benefic aspects from Jupiter/Venus/Moon), Scorpio Mars reproductive medical alert, and 5 Geometric Sambandhas (Kendra 1/4/7/10, Trikona 1/5/9, 2/12, 3/11, 6/8/12).
  - [x] Implement `generateMedhajActivationMasterReport(natalEphem, birthDate, evaluationDate)`.

- [x] **Phase 28.2: UI Deck Integration (`src/components/DashaView.tsx`)**
  - [x] Render Medhaj Activation Masterclass interactive deck cards:
    * Sun-Saturn Conjunction & Age 33 Fateful Divergence Card.
    * Age 25 Twelfth from Jupiter & Ketu Gateway Card.
    * Mars Age 28 & Age 33 10th House Karma Trigger Card.
    * 8/12 Manglik Yoga vs Kuja Dosha Card.
    * 5 Geometric Sambandhas Inspector Card.

- [x] **Phase 28.3: Chatbot System Parity (`src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`)**
  - [x] Add Rule `0AB` in `src/engine/chatPrompt.ts` covering Medhaj Astro Sessions 68, 69, 70 protocols.
  - [x] Inject Section 82 in `src/engine/chatContext.ts` with live Medhaj Activation master telemetry.
  - [x] Add Interceptor 21 in `src/components/AstroChatbot.tsx` for fast 0ms client-side calculation.

- [x] **Phase 28.4: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 125 verifying all 3 sessions, edge cases, returns, degree dominance, and master report.
  - [x] Verify `npm test` passes all 125 tests.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` production compilation succeeds.

---

# Phase 29: Medhaj Astro Sessions 75–79 (Arudha Lagna, Presiding Jyotirlinga, Tide Theory, Support/Opposition & Moksha Dwar)

## Status: Complete & Verified (All 126 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `arudha-lagna-masterclass`, `perception-vs-reality-maya`, `saturn-on-arudha-lagna`, `al-support-2nd-house`, `al-opposition-7th-house`, `house-arudha-transits`, `presiding-jyotirlinga-formula`, `jyotirlinga-ketu-dissolution`, `arudha-tide-theory`, `venus-moon-4th-property-al`, `jupiter-venus-7th-raj-yoga`, `al-trine-benefics-maha-raj-yoga`, `moksha-dwar-dignity`, `planetary-horas`
- **Single Source of Truth**: Tracking Phase 29 implementation across core calculation engine, UI interactive deck, chatbot system parity, and automated test suite.

---

## Phases & Milestones

- [x] **Phase 29.1: Core Medhaj Arudha & Jyotirlinga Engine (`src/engine/medhajArudha.ts`)**
  - [x] Implement Session 75 (Perception vs Reality & Support/Opposition):
    * Evaluate mismatch between physical Lagna ($D_1$) and Arudha Lagna ($AL$) archetypes (e.g. Libra Lagna + Sagittarius AL = perceived as guru; Cancer Lagna + Scorpio AL = perceived as secretive/suspicious; Aquarius AL = eccentric recluse).
    * Saturn on AL: Positive public image (genuine, modest, hardworking, aligned with the common masses).
    * 2nd House from AL: Unconditional worldly support, resources, financial backers, and allies.
    * 7th House from AL: Worldly opposition, hurdles, resistance, and direct challenges.
    * House Arudha Transits ($A_1$ to $A_{12}$): External manifestation through house Arudhas (e.g. Jupiter transiting house that hosts $A_6$ extinguishes debts/enemies; Saturn transiting house that hosts $A_6$ settles litigation/divorce).
  - [x] Implement Session 76 (Presiding Jyotirlinga Discovery Formula):
    * Trines from Arudha Lagna (AL: 1, 5, 9) $\cap$ Quadrants from Natal Moon (Chandra: 1, 4, 7, 10).
    * Mathematical Coprime Law: Steps of 4 (trines) and 3 (kendras) are coprime in modulo 12 ($\gcd(4, 3) = 1$). The intersection ALWAYS yields exactly ONE unique zodiac sign across all 144 sign combinations!
    * Identification of common sign revealing the soul's presiding Jyotirlinga (Rameshwaram to Trimbakeshwar).
    * Classical 1st/7th Arudha exception rule (count 10 houses forward).
    * Ketu past-life karmic dissolution via sunrise/sunset meditation sadhana.
  - [x] Implement Session 77 (The Tide Theory of Arudha Lagna):
    * AL = High Tide (Peak external visibility/action).
    * 4th from AL = High Tide (Inner domestic anchoring).
    * 7th from AL = Low Tide (Moksha Dwar / exit from public illusion).
    * 10th from AL = Low Tide (Low emotional anxiety, natural professional duty).
    * Planetary placements on AL (Jupiter/Venus = perceived as affluent; Retrograde Saturn = misconstrued as deceptive).
  - [x] Implement Session 78 (Real Estate, Wealth & Grand Raj Yogas from AL):
    * Venus & Moon in 4th from AL: Immense tangible properties, real estate, agricultural land, luxury vehicles.
    * Benefics (Jupiter/Mercury) in 4th from AL: High domestic comfort.
    * Father's property: 4th from $A_9$ (Bhagya Pada).
    * Supreme Status Raj Yoga: Jupiter & Venus in 7th from AL.
    * Karmic Nodes: Rahu (future unfulfilled obsessions) vs. Ketu (past satiety & demanded detachment).
  - [x] Implement Session 79 (Grand Raj Yogas & Moksha Dwar Dignity):
    * Supreme Prosperity Maha Raj Yoga: Benefics (Jupiter, Venus, Mercury, waxing Moon) in Trines (1, 5, 9) from AL.
    * 7th from AL Liberation (Moksha Dwar) Planetary Dignity:
      - Exalted planet: Graceful, joyful, willing detachment (e.g. Exalted Saturn in Libra).
      - Debilitated planet: Harsh friction, loss, or forced separation until compelled surrender.
      - Own sign planet: Moderate resolution through negotiation and prayer.
    * Planetary Horas daily routine framework.
  - [x] Implement `generateMedhajArudhaMasterReport(natalEphem, transitEphem, birthDate, evaluationDate)`.

- [x] **Phase 29.2: Interactive UI Deck Integration (`src/components/DashaView.tsx`)**
  - [x] Add Tab 5: `"🕉️ Arudha Lagna & Jyotirlinga (Sessions 75–79 आरूढ़ व ज्योतिर्लिंग)"`.
  - [x] Render interactive cards:
    * Presiding Jyotirlinga & Ketu Karmic Dissolution Card with mathematical intersection derivation.
    * Perception vs Reality & Saturn on AL Image Card.
    * Support (2nd from AL) vs Opposition (7th from AL) Diagnostic Card.
    * High Tide / Low Tide Psychological Quadrant Card.
    * Real Estate & 4th from AL Property Card + Jupiter/Venus in 7th Raj Yoga.
    * Moksha Dwar (7th from AL) Dignity & $A_1$–$A_{12}$ Transit Inspector.

- [x] **Phase 29.3: Chatbot System Parity (`src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`)**
  - [x] Add Rule `0AC` to `src/engine/chatPrompt.ts` with Arudha Lagna, Jyotirlinga, and Tide protocols.
  - [x] Inject Section 83 (`medhajArudhaSummary`) into `src/engine/chatContext.ts` across `career`, `marriage`, and `all` intents.
  - [x] Add Interceptor 22 in `src/components/AstroChatbot.tsx` for fast 0ms resolution.

- [x] **Phase 29.4: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 126 in `tests/engine.test.mjs` verifying all algorithms and the 144-combination coprime invariant.
  - [x] Verify `npm test` passes all 126 tests (126/126 passed).
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` succeeds (Next.js 15 production build clean).

---

# Phase 30: Medhaj Astro Sessions 82, 84 & 85 (Baadhak Theory, Multi-Lagna Audit, Relative Baadhaka, Aquarius 11th Profile & Rahu-Ketu Nodal Transits)

## Status: Complete & Verified (All 127 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `baadhak-theory-masterclass`, `movable-fixed-dual-baadhaka`, `relative-house-baadhaka`, `multi-lagna-baadhaka`, `aries-aquarius-11th-profile`, `baadhaka-viparita-transformation`, `nodal-baadhaka-transits`, `taurus-scorpio-axis-karma`, `fear-dissolution`, `nodal-return-18-5-years`, `nodal-square-cycles`
- **Single Source of Truth**: Tracking Phase 30 implementation across calculation engine, UI interactive deck, chatbot parity, and automated test suite.

---

## Phases & Milestones

- [x] **Phase 30.1: Core Medhaj Baadhak & Nodal Transit Engine (`src/engine/medhajBaadhak.ts`)**
  - [x] Implement Session 82 (Foundational Baadhaka & Relative House Baadhaka):
    * Modality mapping: Movable $\rightarrow$ 11th, Fixed $\rightarrow$ 9th, Dual $\rightarrow$ 7th.
    * Relative Baadhaka calculation for each of the 12 houses ($H_1$ to $H_{12}$) based on the house's occupant sign modality.
    * Viparita transformation potential for 11th (gains/networks), 9th (dharma/guru/fortune), and 7th (alliances/public).
  - [x] Implement Session 84 (Multi-Lagna Audit, Aquarius Profile & Viparita Transformation):
    * Compute Baadhaka for: Physical Lagna ($D_1$), Moon Lagna (Chandra), Sun Lagna (Surya), and Paka Lagna (Lagna Lord sign).
    * Aquarius 11th Baadhaka evaluation for Aries Lagna (Saturn + Rahu co-rulership, Air + Fixed modality).
    * Planetary modification profiles in Baadhaka Bhava: Jupiter, Saturn, Venus, Moon, Mercury, Rahu, Mars.
    * 1st House (vitality) and 5th House (creative intelligence/Purva Punya) release amplification scores.
    * Karma Phala acceptance vs superficial *totka* detection.
  - [x] Implement Session 85 (Rahu-Ketu Transit Dynamics, Axis Karma & F.E.A.R. Antidote):
    * Rahu (material appetite, forward amplification) vs. Ketu (past satiety, dissolution, surrender).
    * Taurus-Scorpio Kalapurusha 2nd/8th axis dynamics (Rahu wealth accumulation vs Ketu unearned asset purge).
    * F.E.A.R. ("False Evidence Appearing Real") metric & Ketu/Shiva detachment antidote.
    * Transits of Rahu and Ketu through natal Baadhaka Bhava and aspecting Baadhakesh.
    * 18.5-Year Nodal Return detector (Ages ~18-19, 37, 55-56) and Nodal Squares (~4.5 and 13.5 years).
  - [x] Implement `generateMedhajBaadhakMasterReport(natalEphem, transitEphem, birthDate, evaluationDate)`.

- [x] **Phase 30.2: Interactive UI Deck Integration (`src/components/DashaView.tsx`)**
  - [x] Add Tab 6: `"🛡️ Baadhak & Nodal Transits (Sessions 82, 84, 85 बाधक व राहु-केतु)"`.
  - [x] Render interactive cards:
    * Multi-Lagna Baadhaka Summary Card (Physical, Moon, Sun, Paka Lagna).
    * Relative House Baadhaka 12-House Interactive Matrix.
    * 11th House Baadhaka Deep Dive & Planetary Occupant Analysis.
    * Viparita Raja Yoga & 1st/5th House Release Metric Card.
    * Rahu-Ketu Nodal Transit & 18.5-Year Cycle Radar.
    * Taurus-Scorpio Axis & F.E.A.R. Transcendence Guidance Card.

- [x] **Phase 30.3: Chatbot System Parity (`src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`)**
  - [x] Add Rule `0AD` to `src/engine/chatPrompt.ts` covering Baadhaka theory, multi-lagna audits, relative Baadhaka, and nodal transits.
  - [x] Inject Section 84 (`medhajBaadhakSummary`) into `src/engine/chatContext.ts` across `career`, `marriage`, and `all` intents.
  - [x] Add Interceptor 23 in `src/components/AstroChatbot.tsx` for fast 0ms interactive Baadhak resolution.

- [x] **Phase 30.4: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 127 in `tests/engine.test.mjs` verifying multi-lagna calculations, 12-house relative modalities, Aquarius profiles, and nodal return cycles.
  - [x] Verify `npm test` passes all 127 tests.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` succeeds (Next.js 15 production build clean).

---

# Phase 31: Medhaj Astro Sessions 86 & 87 (Indu Lagna Wealth Masterclass, Dhana Yogas, 2-4-8 Support Rule, Age Activations & Transit Portals)

## Status: Complete & Verified
- **Trigger Keywords**: `indu-lagna-wealth-masterclass`, `kala-ray-math`, `trine-kendra-dhana-yogas`, `indu-lagna-11th-entrepreneur`, `sustained-support-2-4-8`, `indu-arudha-convergence`, `indu-planetary-activation-ages`, `transit-indu-portals`, `ardra-aggressive-wealth`
- **Single Source of Truth**: Tracking Phase 31 implementation across core calculation engine, UI interactive deck, chatbot parity, and automated test suite.

---

## Phases & Milestones

- [x] **Phase 31.1: Core Medhaj Indu Lagna Wealth Engine (`src/engine/medhajInduLagna.ts`)**
  - [x] Implement Session 86 (Kala Ray Math & Foundational Dignity):
    * Planetary Ray Values: Sun 30, Moon 16, Mars 6, Mercury 8, Jupiter 10, Venus 12, Saturn 1.
    * 9th Lord from Lagna Kala + 9th Lord from Moon Kala $\pmod{12}$, counting from Moon.
    * Kendra/Trikona placement ease vs Dusthana (6, 8, 12) hard labor / stress conditions.
    * Rule of Thumb for Sustained Support: Occupation of houses 2, 4, and 8.
  - [x] Implement Session 87 (Dhana Yogas, Age Activations & Lecture Case Studies):
    * Benefics in Trines (1, 5, 9) and Kendras (1, 4, 7, 10) from Indu Lagna (Dhana Yogas).
    * Indu Lagna in 11th House (especially Movable / Baadhaka) large-scale entrepreneurial wealth.
    * Coincidence with Arudha Lagna (AL): Public perception aligns with actual financial standing.
    * Planetary Maturation Ages on Indu Lagna: Jupiter (16, recurring +12), Sun (22), Moon (24), Venus (26), Mars (28), Mercury (32), Saturn (36+), Rahu (42), Ketu (48).
    * Aggressive / high-risk wealth triggers (Sun, Mars, Ardra Nakshatra).
    * Real-time transit portals: Benefics transiting over Indu Lagna and its Kendra/Trikona axes.
  - [x] Implement `generateMedhajInduLagnaMasterReport(natalEphem, transitEphem, birthDate, evaluationDate)`.

- [x] **Phase 31.2: Interactive UI Deck Integration (`src/components/DashaView.tsx`)**
  - [x] Add Tab 7: `"💰 Indu Lagna Wealth (Sessions 86, 87 इन्दु लग्न)"`.
  - [x] Render interactive cards:
    * Indu Lagna Ray Scorecard & Moon Counting Derivation Card.
    * Kendra / Trikona Dhana Yoga Matrix from Indu Lagna.
    * 2-4-8 Sustained Financial Support Indicator.
    * Chronological Planetary Activation Age Radar.
    * Indu Lagna + Arudha Lagna Convergence & 11th House Entrepreneurial Indicator.
    * Real-Time Transit Portal Watcher over Indu Lagna.

- [x] **Phase 31.3: Chatbot System Parity (`src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`)**
  - [x] Add Rule `0AE` to `src/engine/chatPrompt.ts` covering Indu Lagna, Trine/Kendra Dhana Yogas, 2-4-8 rule, age activation milestones, and transit triggers.
  - [x] Inject Section 85 (`medhajInduLagnaSummary`) into `src/engine/chatContext.ts` across `career`, `wealth`, and `all` intents.
  - [x] Add Interceptor 24 in `src/components/AstroChatbot.tsx` for fast 0ms interactive Indu Lagna wealth resolution.

- [x] **Phase 31.4: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 128 in `tests/engine.test.mjs` verifying lecture benchmarks (Virgo Lagna + Capricorn Moon $\rightarrow$ Leo Indu Lagna), Trine/Kendra Dhana Yogas, 2-4-8 pattern, and activation ages.
  - [x] Verify `npm test` passes all 128 tests (128 pass, 0 fail).
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` succeeds (Next.js 15 production build clean).

---

# Phase 32: Medhaj Astro Sessions 71, 72 & 74 (House Karakas, Marana Karaka Sthana MKS, Rahu-Ketu Past Life Roots & Saturn's Cosmic Law)

## Status: Complete & Verified (All 129 Tests Passing, 0 TS Errors & Production Build Clean)
- **Trigger Keywords**: `house-karakas`, `marana-karaka-sthana`, `mks-suffocation`, `mks-remedies`, `automobile-metaphor`, `ketu-past-life-roots`, `rahu-destination-google-maps`, `saturn-cosmic-boundary-law`, `matsya-water-warning`
- **Single Source of Truth**: Tracking Phase 32 implementation across core calculation engine, UI interactive deck, chatbot parity, and automated test suite.

---

## Phases & Milestones

- [x] **Phase 32.1: Core Medhaj MKS & Past Life Roots Engine (`src/engine/medhajMksPastLife.ts`)**
  - [x] Implement Session 71 (House Karakas & Marana Karaka Sthana):
    * Primary natural significators (Karaka Sthana) for Houses 1 to 12.
    * Marana Karaka Sthana (MKS) placements: Saturn H1, Jupiter H3, Mercury H4/H7, Venus H6, Mars H7, Moon H8, Rahu H9, Sun H12.
    * Suffocation mechanisms, double-labor burden, and specific remedial prescriptions.
  - [x] Implement Session 72 & 74 (Automobile Metaphor & Ketu 12-Sign Past Life Roots):
    * The Automobile Metaphor: Rahu (Destination / Google Maps), Ketu (Past Root / Intention), Saturn (Cosmic Law / Road Rules), Dispositors (Steering Wheel).
    * Ketu 12-Sign Past-Life Decoding (Inverting axis): Aries through Pisces past-life archetypes, karmic excesses, and current Rahu evolutionary growth mandate.
    * Special Matsya Avatar early childhood water safety warning for Ketu in Pisces/water signs.
  - [x] Implement Session 74 (Saturn's Supreme Cosmic Boundary Law across 12 Signs):
    * Invariant boundary laws across all 12 signs (Aries: undisciplined action fails; Taurus: selfish hoarding backfires; Gemini: deceit collapses; Cancer: emotional manipulation exposed; etc.).
  - [x] Implement `generateMedhajMksPastLifeMasterReport(natalEphem, birthDate, evaluationDate)`.

- [x] **Phase 32.2: Interactive UI Deck Integration (`src/components/DashaView.tsx`)**
  - [x] Add Tab 8: `"💀 MKS & Past Life Roots (Sessions 71, 72, 74 मरण व पूर्वजन्म)"`.
  - [x] Render interactive cards:
    * Marana Karaka Sthana (MKS) Suffocation Radar & Specific Remedial Actions.
    * The Automobile Karmic Cockpit Card (Rahu Google Maps, Ketu Past Root, Saturn Law, Dispositor Steering Wheels).
    * Ketu 12-Sign Past-Life Archetype & Current Rahu Mandate Card.
    * Saturn's Supreme Cosmic Boundary Matrix.

- [x] **Phase 32.3: Chatbot System Parity (`src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`)**
  - [x] Add Rule `0AF` to `src/engine/chatPrompt.ts` covering MKS positions/remedies, the Automobile Metaphor, Ketu 12-sign past life origins, and Saturn's cosmic laws.
  - [x] Inject Section 86 (`medhajMksPastLifeSummary`) into `src/engine/chatContext.ts` across `career`, `marriage`, `remedies_health`, and `all` intents.
  - [x] Add Interceptor 25 in `src/components/AstroChatbot.tsx` for fast 0ms interactive MKS and past life resolution.

- [x] **Phase 32.4: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 129 in `tests/engine.test.mjs` verifying all MKS positions, remedial measures, Ketu past-life signs, automobile metaphor dispositors, and Saturn boundary laws.
  - [x] Verify `npm test` passes all 129 tests.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` succeeds (Next.js 15 production build clean).

---

# Phase 33: Medhaj Astro Sessions 83, 88 & 89 (Rahu-Ketu Transit, Rohini Shakata Bhedana, Great 20-Year Conjunction & Anna Tyaga Upavasa)

## Status: Complete & Verified (All 130 Tests Passing, 0 TS Errors & Production Build Clean)
- **Trigger Keywords**: `destiny-breakers`, `rahu-taurus-ketu-scorpio`, `rohini-shakata-bhedana`, `dasharatha-shani-stuti`, `great-conjunction-capricorn`, `prana-apana-vayu`, `mustard-oil-nasal-protocol`, `anna-tyaga-upavasa`, `moon-primacy-yogas`
- **Single Source of Truth**: Tracking Phase 33 implementation across calculation engine, UI interactive deck, chatbot parity, and automated test suite.

---

## Phases & Milestones

- [x] **Phase 33.1: Core Rahu-Ketu Transit & Rohini Bhedana Engine (`src/engine/medhajRahuKetuTransit.ts`)**
  - [x] Implement Session 83 (Nadi "Destiny Breakers" & Taurus/Scorpio Axis Shift):
    * Rahu 2nd house resource expansion, banking, agriculture & economic anxiety.
    * Ketu 8th house unearned wealth destruction, secrets & fear dissolution via confrontation.
    * F.E.A.R. metric ("False Evidence Appearing Real").
  - [x] Implement Session 88 (Cosmic Reset Timelines, 20-Year Great Conjunction & Ayurvedic Shield):
    * Civilizational reset timeline (Teaser Dec 2019–Mar 2020, Trailer Mid-2020, Main Picture Post-Nov 16, 2020).
    * Pluto in Capricorn & Great Conjunction of Jupiter (Prana Vayu) & Saturn (Apana Vayu) at 6° Capricorn (Uttara Ashadha).
    * Debilitated Jupiter health/pharmaceutical warnings vs natural bodily immunity (Jiva).
    * Ayurvedic 6-drop mustard oil nasal protocol (Mars hour 4–6 PM/sunset, Saturn oil, Venus 6 drops, Mars/Jupiter breath).
  - [x] Implement Session 89 (Rohini Shakata Bhedana & Sacred Anna Tyaga Remedy):
    * Rahu retrograde transit in Taurus Nakshatras (Mrigashira -> Rohini -> Krittika).
    * King Dasharatha legend & Rohini Shakata Bhedana (drought, famine, supply-chain risks, Dasharatha Shani Stuti).
    * Ultimate collective remedy: Anna Tyaga (sunset-to-sunrise fasting & voluntary meal reduction).
    * Primacy of the Moon (Chandra) in activating Raja & Dhana Yogas.
    * Ketu in Scorpio spiritual sanctuary.
  - [x] Implement `generateMedhajRahuKetuTransitMasterReport(natalEphem, transitEphem, birthDate, evaluationDate)`.

- [x] **Phase 33.2: Interactive UI Deck Integration (`src/components/DashaView.tsx`)**
  - [x] Add Tab 9: `"🌪️ Nodal Destiny & Rohini Bhedana (Sessions 83, 88, 89 राहु-केतु गोचर)"`.
  - [x] Render 5 interactive cards:
    * Nadi Destiny Breakers & Taurus-Scorpio Axis Radar.
    * 20-Year Great Conjunction & Civilizational Reset Timeline Card (6° Capricorn Uttara Ashadha).
    * Rohini Shakata Bhedana, King Dasharatha Legend & Supply-Chain Risk Card.
    * Ayurvedic 6-Drop Mustard Oil Nasal Shield Protocol Card.
    * Sacred Anna Tyaga (Sunset-to-Sunrise Fasting) & Moon Primacy Card.

- [x] **Phase 33.3: Chatbot System Parity (`src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`)**
  - [x] Add Rule `0AG` to `src/engine/chatPrompt.ts` covering Nadi Destiny Breakers, Rohini Shakata Bhedana, Great Conjunction, Mustard oil nasal protocol, and Anna Tyaga fasting.
  - [x] Inject Section 87 (`medhajRahuKetuTransitSummary`) into `src/engine/chatContext.ts` across `career`, `marriage`, `remedies_health`, and `all` intents.
  - [x] Add Interceptor 26 in `src/components/AstroChatbot.tsx` for fast 0ms interactive nodal transit and remedy resolution.

- [x] **Phase 33.4: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 130 in `tests/engine.test.mjs` verifying all Session 83, 88 & 89 calculations, Rohini Bhedana detection, Great Conjunction at 6° Capricorn, and remedial protocols.
  - [x] Verify `npm test` passes all 130 tests.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` succeeds (Next.js 15 production build clean).

---

# Phase 34: Global Shastric Anonymization & Neutralization (Comprehensive Removal of Teacher, YouTuber & Contemporary Person Names from Frontend & Chatbot)

## Status: Complete & Verified (All 130 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `shastric-neutralization`, `person-name-removal`, `classical-anonymization`, `ui-debranding`, `classical-provenance`
- **Single Source of Truth**: Tracking Phase 34 implementation across all UI decks, chatbot engine prompt/context/interceptors, engine string payloads, and automated test suite.

---

## Phases & Milestones

- [x] **Phase 34.1: UI Components Debranding & Shastric Renaming**
  - [x] `src/components/DashaView.tsx`: Replace tab buttons & card headers (replaced "Medhaj Astro Gochara" with "Classical Gochara & Transit Portals", "Medhaj Astro Planetary Activations" with "Planetary Activations & Sambandha Matrix", "Medhaj Astro Arudha Lagna" with "Arudha Lagna & Jyotirlinga Synthesis", "Medhaj Astro Baadhak Theory" with "Baadhaka Shastra & Obstruction Dynamics", "Medhaj Astro Sessions 86 & 87 Indu Lagna" with "Indu Lagna Wealth & Dhana Shastra", "Medhaj Astro MKS" with "Marana Karaka Sthana & Karmic Origins", "Medhaj Astro Sessions 83, 88, 89 Nodal Destiny" with "Nodal Destiny & Rohini Bhedana").
  - [x] `src/components/ShodashavargaView.tsx`: Replace "Deepanshu Giri RTN Dusthana Suffering" with "RTN Dusthana Karmic Suffering Audit", "Lunar Astro Benchmark Case Match" with "Classical Divisional Benchmark Match", "D-1 10th House Physical Workplace Surroundings Card (Deepanshu Giri Rule)" with "D-1 10th House Physical Workplace Surroundings", and anonymize historical benchmark labels (replaced specific politician names with sovereign/governance archetypes).
  - [x] `src/components/NumerologyView.tsx`: Replace "Lunar Astro Name Vibrational Energy" with "Astro-Phonetic Name Vibrational Energy", "Lunar Astro Suite" with "Astro-Phonetic Vibrational Suite", replace teacher citations with "Classical Nadi & Astro-Phonetics", replace example name placeholders.
  - [x] `src/components/DoubleTransitDeck.tsx`, `EducationStreamDeck.tsx`, `KarmaRebirthDeck.tsx`, `KnRaoTechniquesDeck.tsx`, `MarriageTimingDeck.tsx`: Replace contemporary researcher names with "Classical Research & Shastric Dictum" or "BVB Research Tradition" / "Classical Master Dictum".
  - [x] `src/components/MuhurtaView.tsx` & `LappingMatrixView.tsx`: Replace personal names with "Classical Vedic Panchanga Shastra".

- [x] **Phase 34.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Clean up rules 0D, 0O, 0V, 0W, 0X, and Syllabus Units 52–89 to remove contemporary astrologer/YouTuber names and replace with authoritative classical names / Shastras (*Brihat Parashara Hora Shastra*, *Jaimini Upadesha Sutras*, *Classical Nadi Granthas*, *Svara Jyotish & Astro-Phonetics*, *Deva Keralam / Chandrakala Nadi*).
  - [x] `src/engine/chatContext.ts`: Clean up Section titles and references to ensure clean classical Shastric provenance.

- [x] **Phase 34.3: Chatbot UI Interceptors & Chips (`src/components/AstroChatbot.tsx`)**
  - [x] Replace all occurrences of "Navneet Chitkara", "Deepanshu Giri", "Medhaj Astro", "Lunar Astro", "Dr. Samir Tripathi" in Interceptors 11, 16, 18, 20, 21, 22, 23, 24, 25, 26, chips, and telemetry badges with shastric/classical terms.
  - [x] Retain regex triggers so user questions mentioning these terms continue to resolve seamlessly at 0ms without displaying personal names in the output.

- [x] **Phase 34.4: Engine Display Strings & Explanations**
  - [x] Audit user-facing display strings across engines, replacing person names with classical shastric references.

- [x] **Phase 34.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Audit `tests/engine.test.mjs` to ensure all 130 tests pass with the new normalized wording.
  - [x] Verify `npm test` passes all 130 tests.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm run build` succeeds (Next.js 15 production build clean).

---

# Phase 35: Agni Trines, Ganga Jal Drishti, Divine Lineage Triad & Dual Sign Degree Bifurcation (Syllabus Units 90, 91 & 92)

## Status: Complete & Verified (All 131 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `agni-trine-transit`, `ganga-jal-drishti`, `divine-lineage-triad`, `kula-devata-4th`, `dharma-devata-9th`, `ishta-devata-12th`, `dual-sign-degree-split`, `water-sign-tears`, `zodiac-guna-matrix`
- **Single Source of Truth**: Tracking Phase 35 implementation across `src/engine/agniTransitLineage.ts`, `src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`, `src/components/DashaView.tsx`, and `tests/engine.test.mjs`.

---

## Phases & Milestones

- [x] **Phase 35.1: Core Agni Transit & Divine Lineage Engine (`src/engine/agniTransitLineage.ts`)**
  - [x] Implement Session 90 (Fire Signs & Concurrence):
    * Concurrent Fire Sign Moolatrikona / Own Sign Transits: Mars in Aries, Sun in Leo, Jupiter in Sagittarius.
    * 3 Dimensions of Fire: Aries (Rajasic, "I to I", Commander/Warrior), Leo (Tamasic, "I to You", The King/Sacrifice), Sagittarius (Sattvic, "I to All", Rajpurohit/Guru).
    * Jupiter's Protective *Ganga Jal Drishti*: 5th aspect on Mars (Aries), 9th aspect on Sun (Leo) purifying aggression with dharma, truth, and natural justice (with retrograde ideological polarization telemetry).
    * Mars' 6-month transit in Aries/Pisces with retrogression + Uranus (Harshal) conjunction: sudden volatility, revolutionary breakthroughs.
  - [x] Implement Session 91 (Macro Architecture, Gunas & Water Sign Tears):
    * Zodiac Guna & Perspective Matrix: Signs 1–4 Rajasic ("I to I"), Signs 5–8 Tamasic ("I to You"), Signs 9–12 Sattvic ("I to All").
    * 4 Elements (Fire Dharma, Earth Artha, Air Kama, Water Moksha).
    * Water Sign Emotional Tears Psychology: Cancer (cries for oneself), Scorpio (suppresses tears until volcanic eruption), Pisces (wipes the tears of others / universal empathy).
    * Transit intersection: Fire trine decisive execution, Taurus-Scorpio axis resolution, and preparation for the 20-year Jupiter-Saturn Capricorn ground-reality cycle.
  - [x] Implement Session 92 (Sambandhas, Divine Lineage Triad & Dual Sign Bifurcation):
    * Geometric Sambandhas: Kendra (1/4/7/10 status quo challenge), Trikona (1/5/9 harmony), 3/11 (growth engine), 2/12 (feeder support), 6/8 (friction).
    * Divine Lineage of Houses (Deity Triad):
      - 4th House: Kula Devata (Ancestral / Family Presiding Deity).
      - 9th House: Dharma Devata (Guiding higher principles, righteous conduct, spiritual path).
      - 12th House: Ishta Devata (Personal Divine Ideal guiding soul liberation/Moksha).
    * Behavioral Temperament from Lagna & Lagna Lord:
      - Movable + Movable: Constantly evolving, agile real-time adaptation.
      - Movable + Fixed: Swift external adaptation, resolute unchanging core convictions.
      - Fixed + Fixed: Unyielding, immovable resolve and stubborn conviction.
    * Dual Signs (Dwiswabhava) Degree Bifurcation:
      - 0°–15°: Fixed (Sthira) characteristics.
      - 15°–30°: Movable (Chara) characteristics.
  - [x] Master synthesis report generator function: `generateAgniTransitLineageReport()`.

- [x] **Phase 35.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AH` detailing Agni Trines, Ganga Jal Drishti, 4th/9th/12th Divine Lineage Triad, Water Sign Tears, and Dual Sign 15° split.
  - [x] `src/engine/chatContext.ts`: Add Section 88 dossier (`agniTransitLineageSummary`).

- [x] **Phase 35.3: Chatbot UI Interceptor 27 (`src/components/AstroChatbot.tsx`)**
  - [x] Add fast regex interceptor 27 to respond instantly to queries regarding "fire signs", "agni rashi", "ganga jal drishti", "kula devata", "dharma devata", "dual sign 15 degrees", "water sign tears", etc.
  - [x] Add interactive chips for Agni Trine, Kula Devata, Dharma Devata, and Dual Sign degree dynamics.

- [x] **Phase 35.4: UI Interactive Deck in DashaView (`src/components/DashaView.tsx`)**
  - [x] Add Tab 10: "🔥 Agni Transits, Divine Lineage & Temperament (Syllabus Units 90–92)".
  - [x] Render interactive cards for Fire Trine Moolatrikona, Ganga Jal Drishti, Water Sign Emotional Tears, Divine Lineage Triad, and Lagna Temperament & Dual Sign 15° Cusp.

- [x] **Phase 35.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 131 covering all Session 90, 91, 92 calculations and edge cases.
  - [x] Run `npm test` (all 131 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 36: Bhagya Bindu (Pars Fortuna) Triggers & Secret Code of Relative Planetary Manifestations (Sessions 97 & 99)

## Status: Complete & Verified (All 132 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `bhagya-bindu`, `pars-fortuna`, `fortune-point`, `secret-code-planets`, `highest-manifestation`, `lowest-manifestation`, `mercury-speech-dynamics`, `moolatrikona-to-exaltation`
- **Single Source of Truth**: Tracking Phase 36 implementation across `src/engine/bhagyaBinduSecretCode.ts`, `src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`, `src/components/DashaView.tsx`, and `tests/engine.test.mjs`.

---

## Phases & Milestones

- [x] **Phase 36.1: Core Bhagya Bindu Triggers & Secret Code Engine (`src/engine/bhagyaBinduSecretCode.ts`)**
  - [x] Implement Session 97 (Bhagya Bindu / Pars Fortuna):
    * Precise 360° absolute longitude calculations for Day Birth (Lagna + Moon - Sun) and Night Birth (Lagna + Sun - Moon).
    * House, Rashi, Nakshatra, and Nakshatra Lord.
    * House placement karmic profiles: 4th House (fortunes peak at age 4 and repeat every 12 years: ages 16, 28, 40, 52), 11th House (exceptional cash flow and network elevation), and full 1st–12th house profiles.
    * Geometric relationships: Trines (1st, 5th, 9th - effortless luck), Quadrants (1st, 4th, 7th, 10th - active turning points), Upachayas (3rd & 11th - personal initiative).
    * Real-time transit activation: Evaluate transits of Venus, Mercury, Jupiter, Saturn, Rahu, Ketu over Bhagya Bindu and its geometric aspects.
  - [x] Implement Session 99 (Secret Code of Planets: Relative High vs. Low Manifestations):
    * Master geometric rule: Distance from Moolatrikona to Exaltation = Highest Manifestation; Moolatrikona to Debilitation = Lowest Manifestation (Blind Spot).
    * Planet derivations:
      - Sun (Leo): Highest in 9th from Sun (work ethic, disciplined routine, eliminating debt/enemies); Lowest in 3rd from Sun (subconscious fear, nocturnal anxiety).
      - Moon (Cancer): Highest in 11th from Moon (emotional security, social recognition); Lowest in 5th from Moon (emotional dissatisfaction, rumination over children/father perceptions).
      - Venus (Libra): Highest in 6th from Venus (selfless service, nursing, unconditional patience); Lowest in 12th from Venus (blurred relationship boundaries, sensory indulgence, reckless expenditure).
      - Jupiter (Sagittarius): Highest in 8th from Jupiter (external seekers, research, transformative mysteries); Lowest in 2nd from Jupiter (prophet never honored at home, immediate family undervalues wisdom).
      - Mercury (Virgo): Highest in 1st from Mercury (sharp analytical intellect, articulate expression); Lowest in 7th from Mercury (speech degradation, communication breakdowns with partners).
      - Mars (Aries) & Saturn (Aquarius) extensions: Mars Highest 10th / Lowest 4th; Saturn Highest 9th / Lowest 3rd.
    * Mercury Speech & Communication Dynamics:
      - Mercury position: How you converse.
      - 2nd from Mercury: What you continuously speak about and primary interlocutors.
      - 7th from Mercury: Where speech degrades and misunderstandings arise.
  - [x] Master synthesis report generator function: `generateBhagyaBinduSecretCodeReport(...)`.

- [x] **Phase 36.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AI` detailing Bhagya Bindu transits, 12-year recurring cycles, and the Secret Code of Planets.
  - [x] `src/engine/chatContext.ts`: Add Section 89 dossier (`bhagyaBinduSecretCodeSummary`).

- [x] **Phase 36.3: Chatbot UI Interceptor 28 (`src/components/AstroChatbot.tsx`)**
  - [x] Add fast regex interceptor 28 responding instantaneously to queries on "bhagya bindu", "pars fortuna", "part of fortune", "secret code of planets", "highest manifestation", "lowest manifestation", "mercury speech".
  - [x] Add context chips for Bhagya Bindu, Secret Code, and Mercury Speech Dynamics.

- [x] **Phase 36.4: UI Interactive Deck in DashaView (`src/components/DashaView.tsx`)**
  - [x] Add Tab 11: "🌟 Bhagya Bindu & Secret Code of Planets (Syllabus Units 97 & 99)".
  - [x] Render interactive cards for Bhagya Bindu Point & Age Cycles, Active Transit Triggers, Secret Code Relative Manifestation Matrix, and Mercury Speech Dynamics.

- [x] **Phase 36.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 132 covering all Day/Night births, transits, Secret Code calculations, and Mercury speech dynamics.
  - [x] Run `npm test` (all 132 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 37: Practical Lifestyle Remedies as a Way of Life & The 40-Day Rule (Session 41)

## Status: Complete & Verified (All 133 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `lifestyle-remedies`, `way-of-life`, `40-day-rule`, `daily-conduct-astrology`, `digital-self-control`, `wire-detanglement`, `curd-prohibition-night`, `chandra-water-protocol`
- **Single Source of Truth**: Tracking Phase 37 implementation across `src/engine/lifestyleRemediesWayOfLife.ts`, `src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`, `src/components/DashaView.tsx`, and `tests/engine.test.mjs`.

---

## Phases & Milestones

- [x] **Phase 37.1: Core Lifestyle Remedies & 40-Day Transformation Engine (`src/engine/lifestyleRemediesWayOfLife.ts`)**
  - [x] Implement Session 41 Core Philosophy:
    * Beyond rituals: Daily conduct as non-negotiable remedy reflex (brushing teeth / dressing up analogy).
    * The 40-Day Rule: Consistent practice for 40 consecutive days produces noticeable positive shifts and planetary favor starting on the 41st day.
  - [x] Implement Planet-by-Planet Practical Conduct Protocols:
    * Moon: Drink a glass of water before leaving house, offer water to thirsty travelers, zero water wastage while brushing/bathing.
    * Sun: Wake up at least 15 min before sunrise; late waking erodes solar vitality/willpower/prestige.
    * Jupiter: Daily sharing of sweets, respecting/serving elders/Gurus every day (not limited to Thursdays).
    * Saturn: Penance/discipline, digital self-control (constructive learning vs. base distractions), complete abstinence from alcohol/intoxicants, no outside shoes inside home, hair care, massaging elders' head/feet with oil.
    * Venus: Feed curd to cow/woman, do NOT consume curd at night, relationship fidelity, white donations on Fridays.
    * Mars: Brotherly love with siblings, never encroach on land/property/wealth, never view women with dishonorable intent (property litigations indicate Mars affliction).
    * Rahu: Bathroom & toilet immaculately clean/dry, untangle phone chargers/wires (no messy cords), bucket & mug rule (never leave mug submerged in water bucket), clean trapped hair from brushes/combs immediately.
    * Ketu: Inward stillness/surrender (Moksha), pause during day to chant Om / Om Namah Shivaya with single focus on Shiva.
    * Mercury: Feed green fodder/palak to cows, love/serve children, cultivate cheerful/jovial demeanor, meditate on Vishnu with Om Budhaya Namaha, bring joy/laughter to someone's day.
  - [x] Implement Chart-Specific Personalization:
    * Cross-reference natal ephemeris, active Mahadasha/Antardasha lords, debilitated/combust grahas, and Baadhakesh to assign high-priority focus badges.
  - [x] Master synthesis report generator function: `generateLifestyleRemediesReport(...)`.

- [x] **Phase 37.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AJ` detailing the 40-Day Rule and practical conduct protocols.
  - [x] `src/engine/chatContext.ts`: Add Section 90 dossier (`lifestyleRemediesWayOfLifeSummary`).

- [x] **Phase 37.3: Chatbot UI Interceptor 29 (`src/components/AstroChatbot.tsx`)**
  - [x] Add fast regex interceptor 29 responding instantaneously to queries on "lifestyle remedies", "way of life", "40 day rule", "untangle wires", "curd at night", "daily habits".
  - [x] Add context chips for 40-Day Rule, Dasha Priority Habits, Rahu Detanglement, and Saturn Digital Self-Control.

- [x] **Phase 37.4: UI Interactive Deck in DashaView (`src/components/DashaView.tsx`)**
  - [x] Add Tab 12: "🌿 Lifestyle Remedies — Way of Life (जीवन शैली उपाय - 40-Day Matrix)".
  - [x] Render interactive cards for The 40-Day Rule, Native's Dasha-Targeted Priority Habits, Full 9-Graha Conduct Grid, and 40-Day Habit Tracker.

- [x] **Phase 37.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 133 covering all 9 graha lifestyle remedies, 40-day rule, personalized prioritization based on D1 chart afflictions, and report generation.
  - [x] Run `npm test` (all 133 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 38: Classical Panchanga Deep Synthesis, Dagdha Rashis (Viparita Raja Yoga), Yogi/Avayogi Points & Mantra Science (Sessions 46, 47, 48, 49, 96, 98)

## Status: Complete & Verified (All 134 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `natal-panchanga-deep`, `dagdha-rashi`, `burnt-signs`, `dagdha-viparita-raja-yoga`, `yogi-point`, `avayogi-nakshatra`, `karan-mars-execution`, `fixed-karans-destigmatized`, `three-tier-vishnu-armor`, `panchak-5x`, `abhijit-28th-nakshatra`, `tithi-presiding-deities`
- **Single Source of Truth**: Tracking Phase 38 across `src/engine/natalPanchangaDeep.ts`, `src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`, `src/components/PositionsTable.tsx`, `src/components/DashaView.tsx`, and `tests/engine.test.mjs`.

---

## Phases & Milestones

- [x] **Phase 38.1: Core Natal Panchanga Deep Synthesis Engine (`src/engine/natalPanchangaDeep.ts`)**
  - [x] Implement Five Elemental Limbs (Kshiti, Jala, Pavaka, Gagana, Sameera) with sensory/working organs:
    * Vara (Agni): Desires, Vitality, Eyes & Feet. Evaluates the house of Weekday Ruler revealing core lifelong desires.
    * Karan (Prithvi): Karma, Execution, Nose & Anus. Governed by Mars (*Karama Pradhana*).
    * Nakshatra (Vayu): Relationships, Social Networks, Intellect. Panchak detection (5x multiplier) & Abhijit placement.
    * Tithi (Jala): Emotions, Subconscious Karma, Tongue & Genitals. 5 elemental classes (Nanda, Bhadra, Jaya, Rikta, Poorna), Purna/Kshaya/Vriddhi classification, and 15 Presiding Deities.
    * Yoga (Akasha): Divine Grace (*Daiva Kripa*), Ears & Speech. Governed by Jupiter.
  - [x] Implement Complete Dagdha Rashis (Burnt Signs) & Predictive Rules:
    * Exact lookup for Tithis 1–14 (and None for 15/30).
    * **Viparita Raja Yoga**: If Dagdha sign falls in 6th, 8th, or 12th house relative to Lagna (debts, litigations, diseases burnt away).
    * **Retrograde Remediation**: If a retrograde planet occupies a Dagdha sign (tenacious persistence turns into an asset).
    * **Kendra/Trikona Affliction**: Initial setbacks requiring Amavasya/Purnima sadhana and Tithi deity invocation.
    * Detailed planetary analysis of occupants in Dagdha signs.
  - [x] Implement Yogi, Sahayogi & Avayogi Mathematical Point Engine:
    * $\text{Yogi Point} = (\text{Surya Longitude} + \text{Chandra Longitude} + 93^\circ 20') \pmod{360^\circ}$.
    * Computes Yogi Nakshatra, Yogi Planet (prosperity catalyst), and Sahayogi (sign lord).
    * Computes Avayogi Nakshatra (+6 constellations from Yogi Nakshatra) and Avayogi Planet (karmic friction & refinement).
  - [x] Implement 11 Karans & Mars Work Execution Dynamics:
    * 7 Movable Karans (Bava-Sun, Balava-Moon, Kaulava-Mars, Taitila-Mercury, Gara-Jupiter, Vanija-Venus, Vishti-Saturn).
    * 4 Fixed Karans de-stigmatized: Shakuni (strategic survivor), Chatushpada & Naga (metaphysical endurance), Kimstughna (independent initiative).
    * Operational synthesis of Birth Karan ruler + Mars house placement in native's chart.
  - [x] Implement Mantra Science & Three-Tier Vishnu Armor:
    * Suffix classification: *Svaha* (sacrificial/fire), *Phat* (forceful/subjugating), *Namaha* (universal surrender for Kali Yuga).
    * Three-Tier Vishnu Armor mapping: Physical (*Om Narayanaya Namaha*), Mental (*Om Vishnave Namaha*), Spiritual (*Om Namo Bhagavate Vasudevaya*).
  - [x] Master synthesis report generator: `generateNatalPanchangaDeepReport(...)`.

- [x] **Phase 38.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AK` detailing 5 Elemental Limbs, Weekday desire house, Dagdha Rashi Viparita Raja Yoga, Yogi/Avayogi points, and Three-Tier Vishnu Armor.
  - [x] `src/engine/chatContext.ts`: Add Section 91 dossier (`natalPanchangaDeepSummary`).

- [x] **Phase 38.3: Chatbot UI Interceptor 30 (`src/components/AstroChatbot.tsx`)**
  - [x] Add fast regex interceptor 30 responding instantaneously to queries on "dagdha rashi", "burnt signs", "yogi avayogi", "panchak", "karan execution", "vishnu armor".
  - [x] Add context chips for Dagdha Viparita Yoga, Yogi Point, Weekday Desire, and Vishnu Armor.

- [x] **Phase 38.4: UI Interactive Deck Upgrades (`PositionsTable.tsx` & `DashaView.tsx`)**
  - [x] Upgrade Tab 3 in `src/components/PositionsTable.tsx` to the rich **"Panchanga & Dagdha Suite (पञ्चाङ्ग एवं दग्ध राशि)"**.
  - [x] Add Tab 13 in `src/components/DashaView.tsx`: **"🌌 Panchanga Blueprint & Dagdha Yoga"** with interactive cards for 5 Elements, Dagdha Viparita Yoga, Yogi/Avayogi, Karan-Mars Execution, and Vishnu Armor.

- [x] **Phase 38.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 134 verifying Dagdha lookup for all 15 tithis, Viparita Raja Yoga in 6/8/12, Retrograde remediation, Yogi/Avayogi mathematics (+6 nakshatras), Weekday desire house, Panchak 5x detection, and Vishnu Armor.
  - [x] Run `npm test` (all 134 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 39: Significance of Rashi Capricorn (Makara), Kurma Avatara Archetype, Saturn's 5-Fold Influence Matrix & Kali Yuga Redemption (Sessions 36, 37, 38)

## Status: Complete & Verified (All 135 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `makara-rashi`, `capricorn-significance`, `kurma-avatara-archetype`, `samudra-manthan-duty`, `chirasthayi-yash`, `saturn-shadow-mechanics`, `chhaya-flanking-effect`, `saturn-4th-fruition`, `manda-5th-hurdle`, `multi-lagna-framework`, `artha-trikona-triad`, `purusha-stri-polarity`, `king-parikshit-kali-yuga`, `respiratory-shield-remedy`
- **Single Source of Truth**: Tracking Phase 39 across `src/engine/makaraKurmaSaturn.ts`, `src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`, `src/components/DashaView.tsx`, and `tests/engine.test.mjs`.

---

## Phases & Milestones

- [x] **Phase 39.1: Core Makara Kurma Saturn Engine (`src/engine/makaraKurmaSaturn.ts`)**
  - [x] Implement Multi-Lagna Framework of Existence:
    * 7 reference centers: Physical Lagna (appearance), Lagnesha (daily operation), Moon Lagna (Purva Janma emotional karma), Guru Lagna (divine consciousness/wisdom), Surya Lagna (soul focus/vitality), Saturn (Karma Karaka/duty), Arudha Lagna (world perception/Maya).
  - [x] Implement Structural Evolution of Signs & Gunas:
    * 1–4 (Rajasic "I to I"), 5–8 (Tamasic "I to You"), 9–12 (Sattvic "I to All").
    * Artha Trikona Triad: 2nd House Taurus (Rajasic Earth - accumulation), 6th House Virgo (Tamasic Earth - practical service), 10th House Capricorn (Sattvic Earth - Nishkama Karma).
  - [x] Implement Kurma Avatara Archetype & Capricorn House Law:
    * Samudra Manthan myth: Vishnu as tortoise bearing grinding weight of Mount Mandara; bruised, crushed, forgotten when nectar/gems were distributed.
    * The Capricorn Law across all 12 houses: Perform heavy labor quietly without expectation of praise, yielding *Chirasthayi Yash* (enduring fame).
    * Planetary occupants in Capricorn (Rahu eccentric hair, Mercury trendy hair, Saturn disciplined hair, Mars exalted supreme execution, Jupiter debilitated practical grounding).
  - [x] Implement Saturn's 5-Fold Influence Matrix:
    * 1. Occupied House & *Heen Bhavna* (inferiority complex domain).
    * 2. Chhaya (Shadow) Flanking Effect: 1 house behind (12th from Saturn) and 1 house ahead (2nd from Saturn).
    * 3. 4th House Karmic Fruition: Concentrates and fortifies tangible results 4 houses forward.
    * 4. Special Aspects (Drishti): 3rd, 7th, 10th houses.
    * 5. 5th House Limping Trigger (Manda Effect): Developmental hurdles/tests 5 houses forward.
  - [x] Implement Saturn in 12 Signs & House Maturation / Aging:
    * 12 sign psychological profiles (Aries speed vs patience Raj Yoga, Taurus avoid greed, etc.).
    * House Aging: Early maturity in H1, elder speech in H2, sibling burden in H3, mother burden/aging in H4, serious children in H5, older spouse in H7, father stern/early aging in H9.
  - [x] Implement Purusha vs Stri Rashi Polarity:
    * Odd signs (1, 3, 5, 7, 9, 11 - Fire/Air - Initiative) vs Even signs (2, 4, 6, 8, 10, 12 - Earth/Water - Receptive).
  - [x] Implement King Parikshit Kali Yuga Redemption Directive & Practical Hygiene:
    * Degenerated values from Shrimad Bhagavata Mahapurana.
    * Singular Salvation: Nama Sankirtana (Ram, Om Namah Shivaya) + Nishkama Karma.
    * Master Respiratory Remedy anatomy: Mars outer nostrils, Jupiter Prana, Saturn Apana/mustard oil, Venus 6 drops Sanjeevani.
    * Footwear & hair hygiene rules.
  - [x] Implement `generateMakaraKurmaMasterReport(natalEphem, birthDate)`.

- [x] **Phase 39.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AL` detailing the Kurma archetype, Saturn's 5-fold reach, the 7-fold Multi-Lagna framework, and King Parikshit's Kali Yuga redemption.
  - [x] `src/engine/chatContext.ts`: Add Section 92 dossier (`makaraKurmaSaturnSummary`).

- [x] **Phase 39.3: Chatbot UI Interceptor 31 (`src/components/AstroChatbot.tsx`)**
  - [x] Add fast regex interceptor 31 responding to "makara", "capricorn", "kurma avatara", "saturn shadow", "chhaya effect", "manda effect", "multi lagna", "artha trikona", "purusha stri", "heen bhavna".
  - [x] Add action chips for Kurma Archetype, Saturn 5-Fold Reach, Multi-Lagna Audit, and Kali Yuga Redemption.

- [x] **Phase 39.4: UI Interactive Deck in DashaView (`src/components/DashaView.tsx`)**
  - [x] Add Tab 14: **"🐢 Makara Rashi & Kurma Avatara (मकर राशि, कूर्म अवतार व शनि छाया)"** with interactive diagnostic cards.

- [x] **Phase 39.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 135 verifying all calculations, 7 Multi-Lagna centers, Saturn 5-fold reach, Capricorn house mapping, and Purusha/Stri balance.
  - [x] Run `npm test` (all 135 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 40: Significance of Rashi Aquarius (Kumbha), Rahu-Saturn-Uranus Triad, Bhrigu Bindu & Karmic Protection (Sessions 39 & 40)

## Status: Complete & Verified (All 136 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `kumbha-rashi`, `aquarius-significance`, `bhrigu-bindu`, `destiny-point`, `water-bearer-archetype`, `pitcher-selfless-giving`, `danta-teeth-indicator`, `11th-house-true-friends`, `varaha-avatara-karmic`, `jalandhara-rahu-diplomacy`, `rahu-non-exploitation`, `batuk-bhairava-shield`, `street-dog-silver-elephant`
- **Single Source of Truth**: Tracking Phase 40 across `src/engine/kumbhaAquariusRahu.ts`, `src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`, `src/components/DashaView.tsx`, and `tests/engine.test.mjs`.

---

## Phases & Milestones

- [x] **Phase 40.1: Core Kumbha Aquarius Rahu Engine (`src/engine/kumbhaAquariusRahu.ts`)**
  - [x] Implement Bhrigu Bindu & Destiny Point Mathematical Axis:
    * Bhrigu Bindu: exact shorter-arc midpoint between Rahu and Moon longitudes.
    * Destiny Point: $180^\circ$ opposition to Bhrigu Bindu (Karmic trigger / Bhagya point).
    * Nakshatra, Pada, Lord, Rashi, and House mapping (from Lagna and Moon).
    * Conjunctions ($\le 3^\circ 20'$) and aspects to Bhrigu Bindu axis.
  - [x] Implement Water-Bearer (Kumbha / Pitcher) Archetype & 12 Houses:
    * Selfless pouring out of water to quench others' thirst without personal recognition.
    * 11th House past-life debt clearance before Pisces 12th house Moksha.
    * House-specific selfless service prescriptions (H1 to H12).
  - [x] Implement Teeth (*Danta*) Physical Indicator:
    * Dental characteristics mapped to the house where Aquarius resides (H1 self, H2 family/maternal uncle, H3 siblings/neighbors, H4 mother, H5 children/partner, H7 spouse, H9 father, etc.).
  - [x] Implement 11th House True Friend Rule & Name Initial Matrix:
    * Fixed Air fidelity: 11th house from Lagna & Moon indicates friends who never betray.
    * Trinal allies: 9th House (Dharma) and 5th House (Purva Punya).
    * Name initial letter-to-rashi alignment for friend verification.
  - [x] Implement Rahu House Non-Exploitation Universal Law:
    * Danger matrix across all 12 houses: never cheat, deceive, or exploit significations of Rahu's house (H1 dignity, H2 money/inheritance, H3 siblings, H4 property/mother, H5 children/students, H6 subordinates, H7 women/spouse, etc.).
    * Active service pathways to convert Rahu's karmic debt into divine protection.
  - [x] Implement Tri-Rulership Matrix & Mythological Archetypes:
    * Saturn (discipline & endurance), Rahu (ambition & diplomatic scope), Uranus (sudden life transformations).
    * Varaha Avatara Analogy: Earth rescue in beast form, foundational work without bitter vanity.
    * Rahu Jalandhara Legend: Diplomatic courage and eloquence in conveying delicate/controversial truths calmly without sparking outrage.
  - [x] Implement Batuk Bhairava Spiritual Shield, Practical Animal Remedies & Bodily Correspondences:
    * Batuk Bhairav Stotra / Bhairava Ashtakam protection against Rahu-Ketu shocks and afflicted Aquarius.
    * Practical animal remedies: street dogs & elephants (silver elephant for Rahu-Saturn-Ganesha harmony).
    * 9-Point bodily correspondence table (gestures H3, speech H2, clothes Venus, breath Jupiter, nose Mars, eye vitality Venus, eye structure Mars, eye beauty Moon, hair/nails Saturn).
  - [x] Implement `generateKumbhaAquariusMasterReport(natalEphem, birthDate)`.

- [x] **Phase 40.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AM` detailing Kumbha Water-Bearer archetype, Teeth indicator, 11th house friends, Bhrigu Bindu axis, Rahu non-exploitation law, and Batuk Bhairava shield.
  - [x] `src/engine/chatContext.ts`: Add Section 93 dossier (`kumbhaAquariusRahuSummary`).

- [x] **Phase 40.3: Chatbot UI Interceptor 32 (`src/components/AstroChatbot.tsx`)**
  - [x] Add fast regex interceptor 32 responding to "kumbha", "aquarius", "bhrigu bindu", "destiny point", "teeth", "danta", "true friends", "varaha", "jalandhara", "batuk bhairav", "never exploit rahu".
  - [x] Add action chips for Bhrigu Bindu, Aquarius House Duty, Rahu Warning, and Bhairav Shield.

- [x] **Phase 40.4: UI Interactive Deck in DashaView (`src/components/DashaView.tsx`)**
  - [x] Add Tab 15: **"🏺 Kumbha Rashi, Bhrigu Bindu & Rahu-Saturn Triad (कुम्भ राशि, भृगु बिंदु व राहु कवच)"** with interactive diagnostic cards.

- [x] **Phase 40.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 136 verifying Bhrigu Bindu & Destiny Point, Aquarius house placement, Teeth mapping, Rahu non-exploitation matrix, and master report.
  - [x] Run `npm test` (all 136 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 41: Pisces (Meena) Archetype, Kalapurusha Script Overlay, Elemental Immunity & Special Drishti Mechanics (Sessions 42, 43, 44, 45)

## Status: Complete & Verified (All 156 Tests Passing & 0 TS Errors)
- **Trigger Keywords**: `meena-rashi`, `pisces-significance`, `blind-faith-pisces`, `andha-vishwas`, `daiva-kripa`, `kalapurusha-script-overlay`, `elemental-immunity-hierarchy`, `pathogen-resistance`, `water-lord-fire-immunity`, `special-drishti-archetypes`, `saturn-gemini-capricorn-aspects`, `mars-cancer-scorpio-aspects`, `jupiter-leo-sagittarius-aspects`, `rahu-ketu-nodal-aspects`
- **Single Source of Truth**: Tracking Phase 41 across `src/engine/meenaKalapurushaDrishti.ts`, `src/engine/chatPrompt.ts`, `src/engine/chatContext.ts`, `src/components/AstroChatbot.tsx`, `src/components/DashaView.tsx`, and `tests/engine.test.mjs`.

---

## Phases & Milestones

- [x] **Phase 41.1: Core Pisces Kalapurusha Drishti Engine (`src/engine/meenaKalapurushaDrishti.ts`)**
  - [x] Implement Pisces (Meena) Archetype & 12 Houses:
    * Two fish swimming in opposite directions (Moksha vs rebirth).
    * Dual Sattvic Water: universal tears shed for all humanity (universal compassion).
    * Blind Faith (*Andha Vishwas*) & Divine Help (*Daiva Kripa*) house mandate: human calculation fails, only divine grace can rescue.
    * 12th House & Expenditure Mechanics: voluntary spiritual donation vs forced drainage, sleep quality, and bedroom sanctuary indicators (Jupiter/Sagittarius shrine presence vs Rahu/Venus nocturnal affliction).
    * Planetary behavior inside Pisces: Venus exalted (highest spiritual bliss, selfless love, divine marriage), Mercury debilitated (commercial logic drowns in ocean of faith; calculative blind spots), Saturn in Pisces (sustained silent service), Rahu in Pisces (fallen cunning).
  - [x] Implement Kalapurusha 12-House Energy Script Overlay:
    * Houses as fixed frames vs Signs as energy scripts.
    * Systematic evaluation mapping every house's sign to its natural Kalapurusha house position and generating the active behavioral script.
  - [x] Implement Elemental Immunity Hierarchy & Pathogen Resistance:
    * Fire (Agni Tattva): highest cellular heat, strongest disease resistance.
    * Earth (Prithvi Tattva): structural endurance, physical stability.
    * Air (Vayu Tattva): moderate; nervous & respiratory fluctuations.
    * Water (Jala Tattva): most vulnerable to contagious pathogens, fluid-borne illnesses, emotional contagion.
    * Water Ascendant Immunity Exception: if Water ascendant's lord sits in a Fire sign, immunity improves markedly.
  - [x] Implement Special Drishti Kalapurusha Archetype Resonance:
    * Saturn 3rd Aspect (Gemini/Effort - Arduous manual toil) & 10th Aspect (Capricorn/Duty - Nishkama Karma without ego).
    * Mars 4th Aspect (Cancer/Comfort - Forceful boundary intrusion) & 8th Aspect (Scorpio/Investigation - Surgical transformation).
    * Jupiter 5th Aspect (Leo/Creation - Loving parental nurture) & 9th Aspect (Sagittarius/Dharma - Expansion & divine fortune).
    * Rahu 5th/9th Aspect (Material magnification & obsession) & Ketu 5th/9th Aspect (Spiritual detachment & contraction).
    * Universal 7th Aspect across all grahas.
  - [x] Implement `generateMeenaKalapurushaDrishtiMasterReport(natalEphem, birthDate)`.

- [x] **Phase 41.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AN` detailing Pisces Blind Faith mandate, Kalapurusha Script Overlay, Elemental Immunity Hierarchy, and Special Aspect archetypes.
  - [x] `src/engine/chatContext.ts`: Add Section 94 dossier (`meenaKalapurushaDrishtiSummary`).

- [x] **Phase 41.3: Chatbot UI Interceptor 33 (`src/components/AstroChatbot.tsx`)**
  - [x] Add fast regex interceptor 33 responding to "meena", "pisces", "blind faith", "andha vishwas", "daiva kripa", "kalapurusha overlay", "script overlay", "elemental immunity", "pathogen vulnerability", "saturn 3rd aspect", "mars 4th aspect", "special drishti".
  - [x] Add action chips for Pisces Blind Faith, Kalapurusha Script, Elemental Immunity, and Special Drishti Matrix.

- [x] **Phase 41.4: UI Interactive Deck in DashaView (`src/components/DashaView.tsx`)**
  - [x] Add Tab 16: **"🐟 Meena & Kalapurusha Script (मीन राशि, कालपुरुष लिपि व दृष्टि रहस्य)"** with interactive diagnostic cards.

- [x] **Phase 41.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 137 verifying Pisces house location, Kalapurusha 12-house script overlay, Elemental immunity hierarchy, and Special aspect resonance.
  - [x] Run `npm test` (all 137 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 42: Planetary Exaltation & Debilitation Archetypes (Uchha & Neecha), Conscious Awareness vs. Blind Spot, Father-Son Inversion, and Transit Geometric Axes (Sessions 80 and 81)

## Overview & Trigger Keywords
- **Keywords:** `exaltation-debilitation-psychology`, `uchha-neecha-grahas`, `conscious-awareness-superpower`, `debilitation-blind-spot`, `lagnesha-protection-primacy`, `father-son-sun-saturn-inversion`, `transit-180-opposition-dominance`, `transit-3-11-upachaya-inspiration`, `transit-6-8-shadashtaka-friction`, `moon-venus-taurus-ethics`
- **Scope:**
  1. Archetypal Psychology of Dignities: Why planets exalt/debilitate where they do across all 7 classical planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn).
  2. Revolutionary Paradigm: Exaltation = High Conscious Awareness (*Chetana / Jagruti* from past life) vs. Debilitation = Blind Spot / Inexperience Area (humble conscious effort required, not doom).
  3. The Primacy of Lagnesha: The Ascendant Lord is the unbreakable chart protector, protecting the native and vitalizing its occupied house even if debilitated.
  4. Father-Son Inversion Axis: Sun exalts in Aries / debilitates in Libra; Saturn exalts in Libra / debilitates in Aries.
  5. Real-Time Transit Geometric Dynamics: 180° Direct Oppositions (dominance audit & leadership solutions), 3/11 Upachaya inspiration vectors, 6/8 Shadashtaka friction vectors, and Moon-Venus in Taurus relational ethics.

## Phases & Milestones

- [x] **Phase 42.1: Core Calculation Engine (`src/engine/uchhaNeechaAwareness.ts`)**
  - [x] Implement `PLANETARY_DIGNITY_PSYCHOLOGY` dictionary for 7 classical planets.
  - [x] Implement `evaluateNatalDignityAwareness(natalEphem)`:
    * Dignity classification (Exalted, Moolatrikona, Own, Friendly, Neutral, Enemy, Debilitated).
    * High Conscious Awareness superpower mappings for exalted grahas.
    * Blind Spot / Inexperience warning mappings & remedial mindfulness for debilitated grahas.
    * Lagnesha Primacy & Protection Shield Factor calculation.
    * Father-Son Sun/Saturn Inversion axis detection.
  - [x] Implement `evaluateTransitGeometricDynamics(natalEphem, transitEphem)`:
    * 180° Direct Opposition dominance evaluation (Dignity + Retrograde Chesta Bala) & leadership prescriptions.
    * 3/11 Upachaya inspiration & resource catalyst vectors.
    * 6/8 Shadashtaka moral friction & ideological tension vectors.
    * Moon-Venus in Taurus conjunction ethical audit.
  - [x] Implement `generateUchhaNeechaAwarenessMasterReport(natalEphem, transitEphem)`.

- [x] **Phase 42.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AO` detailing Exaltation Awareness vs Debilitation Blind Spot, Lagnesha Protection, Father-Son Inversion, and Transit Geometric Axes.
  - [x] `src/engine/chatContext.ts`: Add Section 95 dossier (`uchhaNeechaAwarenessSummary`).

- [x] **Phase 42.3: Chatbot UI Fast Interceptor 34 (`src/components/AstroChatbot.tsx`)**
  - [x] Add 0ms client-side regex interceptor 34 matching exaltation/debilitation queries with 4 action chips.

- [x] **Phase 42.4: UI Interactive Deck Tab 17 in DashaView (`src/components/DashaView.tsx`)**
  - [x] Add Tab 17: **"⚖️ Uchha, Neecha & Transit Dynamics (उच्च-नीच चेतना, अंध-बिंदु व गोचर दृष्टि)"** with 4 interactive diagnostic cards.

- [x] **Phase 42.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 138 verifying all calculation formulas, dictionaries, transit vectors, and master dossier generator.
  - [x] Run `npm test` (all 138 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 43: The Three Sages (Narada, Agastya, Durvasa), D-3 Drekkana Temperaments, Sacred Lineage Deities & 12-Sign Lord Blind Spots (Sessions 93, 94 & 95)

## Status: Complete & Verified (All 139 Tests Passing & Production Build Clean)
- **Keywords:** `three-sages-rishis`, `devarshi-narada`, `brahmarshi-agastya`, `maharshi-durvasa`, `drekkana-d3-temperaments`, `sacred-lineage-deities`, `kula-devata-elemental-propitiation`, `dharma-devata-9th`, `ishta-devata-12th`, `3rd-house-12yr-change-wave`, `paramochha-deep-exaltation-degrees`, `12-sign-lord-awareness-blind-spots`
- **Scope:**
  1. The Three Sages (Rishi) Modality Framework: Movable (Narada - mind/mobility), Fixed (Agastya - protection/grounded balance), Dual (Durvasa - discipline/intense penance/karmic burning).
  2. Parashari $10^\circ$ Drekkana Rishi Allocation Engine across all 9 planets + Lagna.
  3. Sacred Lineage of Houses (Deity Triad): 4th House Kula Devata (with Water/Fire/Earth/Air elemental propitiation), 9th House Dharma Devata, 12th House Ishta Devata.
  4. Life Axis of Entry and Exit: 3rd House 12-Year Change Wave ($Age = 3 + 12k$), 4th birth vs 8th transition release, and 3rd-to-9th Adhyatma-to-Dharma evolution.
  5. Deep Exaltation Degrees (*Paramochha Amsha*): Sun $10^\circ$ Aries, Moon $3^\circ$ Taurus, Jupiter $5^\circ$ Cancer, Mars $28^\circ$ Capricorn, Venus $27^\circ$ Pisces, Mercury $15^\circ$ Virgo, Saturn $20^\circ$ Libra.
  6. Sign-by-Sign Innate Awareness vs. Blind Spot Diagnostics: Analyzing the 12 signs through where their lord exalts (highest natural competence) and where it debilitates (inherent blind spot relative to the sign).

## Phases & Milestones

- [x] **Phase 43.1: Core Calculation Engine (`src/engine/rishiDrekkanaAwareness.ts`)**
  - [x] Implement `THREE_RISHIS_CONFIG` dictionary (Narada, Agastya, Durvasa).
  - [x] Implement `evaluateDrekkanaRishiAllocation(natalEphem)` for all 9 planets and Lagna.
  - [x] Implement `evaluateSacredLineageDeities(natalEphem)` with 4th-house elemental propitiation rules.
  - [x] Implement `evaluateLifeAxisAndEntryExit(natalEphem, currentDate)` with 3rd-house 12-year change cycles ($Age = 3 + 12k$).
  - [x] Implement `evaluateDeepDignityDegrees(natalEphem)` with Paramochha orb proximities.
  - [x] Implement `evaluateSignLordAwarenessBlindSpots(natalEphem)` covering all 12 signs (with focus on Lagna/Moon sign).
  - [x] Implement `generateRishiDrekkanaMasterReport(natalEphem, evaluationDate)`.

- [x] **Phase 43.2: Chatbot Prompt & Context System Parity (`src/engine/chatPrompt.ts` & `src/engine/chatContext.ts`)**
  - [x] `src/engine/chatPrompt.ts`: Add Rule `0AP` detailing Three Rishis D-3 Allocations, Sacred Lineage Deities, 3rd House 12-Year Change Cycles, and 12-Sign Lord Blind Spots.
  - [x] `src/engine/chatContext.ts`: Add Section 96 dossier (`rishiDrekkanaSummary`).

- [x] **Phase 43.3: Chatbot UI Fast Interceptor 35 (`src/components/AstroChatbot.tsx`)**
  - [x] Add 0ms client-side regex interceptor 35 matching Rishi Drekkana, Kula Devata, Paramochha, and 12-sign blind spot queries with 4 action chips.

- [x] **Phase 43.4: UI Interactive Deck Tab 18 in DashaView (`src/components/DashaView.tsx`)**
  - [x] Add Tab 18: **"🧘 Three Rishis & Sacred Lineage (त्रि-ऋषि द्रेष्काण, कुलदेवता व 12 राशि अंध-बिंदु)"** with 4 interactive diagnostic cards.

- [x] **Phase 43.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 139 verifying all formulas, Drekkana allocations, Kula Devata elemental rules, 12-year change cycles, Paramochha degrees, and sign-lord blind spots.
  - [x] Run `npm test` (all 139 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 44: Proactive Astrological Chatbot Nerve Center, Bi-Directional Deep Linking & Multi-Engine Master Consultation Journeys

## Status: Complete & Verified (All 140 Tests Passing & Production Build Clean)
- **Keywords:** `proactive-chatbot-nerve-center`, `chat-to-ui-deep-linking`, `chart-aware-predictive-welcome`, `guided-master-consultation-journeys`, `inline-deeplink-badges`, `semantic-intent-expansion`
- **Scope:**
  1. Bi-Directional Chat-to-UI Tab Navigation: Decoupled custom event bus (`astro-switch-tab`) allowing chatbot responses to seamlessly switch and scroll to any of the 18 tabs in `DashaView.tsx`.
  2. Dynamic Chart-Aware Welcome & Predictive Alerts: Auto-inspects the native's chart upon opening chat, highlighting active 12-year change wave status, dominant Rishi archetype, Kula Devata propitiation, and Lagnesha superpower vs blind spot.
  3. Guided 1-Click Master Consultation Journeys (Fast-Path Interceptor 36): Synthesizes multiple engines for high-impact life domains:
     - 💼 Career & Wealth Master Audit (D10, Indu Lagna, 10th Lord Drekkana Sage, 2-4-8 Rule).
     - ⏳ Life Pivots & 12-Year Change Waves (3rd House Wave, Vimshottari Dasha, Nodal Returns).
     - 🪷 Sacred Lineage & Elemental Remedies (4th Kula Devata, 9th Dharma, 12th Ishta, 40-Day Rule).
     - ⚖️ Superpowers & Subconscious Blind Spots (Exaltation Awareness vs Debilitation Blind Spots, 12-Sign Lord Matrix).
     - 🛡️ Lagnesha Sovereign Shield (Lagna Lord Vitalization & Cancelled Doshas).
  4. Natural Language Semantic Keyword Expansion across Fast-Path Interceptors.
  5. Automated Verification in `tests/engine.test.mjs` (Subtest 140) and zero TypeScript errors.

## Phases & Milestones

- [x] **Phase 44.1: Bi-Directional Chat-to-UI Tab Switcher Engine (`src/components/DashaView.tsx`)**
  - [x] Add `id="dasha-deck-container"` and `astro-switch-tab` custom event listener in `DashaView.tsx` supporting all 18 tabs.

- [x] **Phase 44.2: Message Parser Deep Link Support & Chat Switcher Dispatcher (`src/components/AstroChatbot.tsx`)**
  - [x] Upgrade `parseMessageContent` to extract `deeplinks: { tabId: string; label: string }[]` from ````deeplinks ... ```` blocks.
  - [x] Add `switchDashboardTab(tabId)` dispatcher and render clickable deep-link buttons inside assistant messages.

- [x] **Phase 44.3: Dynamic Chart-Aware Welcome & Master Consultation Journey Quick Bar (`src/components/AstroChatbot.tsx`)**
  - [x] Implement `buildPersonalizedWelcomeMessage(natalEphem)` generating chart-specific highlights (12-year wave, dominant sage, Kula Devata, Lagna superpower).
  - [x] Add 1-tap "Master Journeys" quick-pill bar directly below category tabs.

- [x] **Phase 44.4: Master Consultation Journeys Interceptor 36 & Semantic Intent Expansion (`src/components/AstroChatbot.tsx`)**
  - [x] Add Interceptor 36 for Career & Wealth, Life Pivots, Sacred Lineage, Superpowers/Blind Spots, and Lagnesha Shield.
  - [x] Expand natural language synonyms in Interceptor 35, 34, 28, and 18 for everyday conversational queries.

- [x] **Phase 44.5: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 140 verifying `parseMessageContent` deeplink extraction, `buildPersonalizedWelcomeMessage`, and journey syntheses.
  - [x] Run `npm test` (all 140 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 45: Root vs Fruit Divisional Projection Matrix & Navamsha Manifestation Timing Engine

## Status: Complete & Verified (All 141 Tests Passing & Production Build Clean)
- **Keywords:** `root-vs-fruit-matrix`, `divisional-projection-engine`, `navamsha-marriage-fruition`, `navamsha-career-fruition`, `saturn-dietary-nadi`, `sign-dasha-archetypes`, `zero-names-frontend-guarantee`
- **Scope:**
  1. Core Root-Fruit Projection Engine (`src/engine/rootFruitProjection.ts`):
     - D1 House Sign to D9 House Projection Matrix for all 12 houses (Seed vs Manifestation Fruit).
     - 7th House Marital Fruition Gate & Post-Marriage Turmoil Risk Assessment (D1 7th sign falling in D9 6th/8th/12th vs Lagna/Kendra).
     - 10th House Career Manifestation Gate (D1 10th sign falling in D9 4th = domestic sanctuary / remote architecture; Gemini career overhaul & transfer triggers).
     - Special Dietary & Fasting Nadi Rule (Saturn 2nd house in Rohini caloric restriction vs Bharani / other nakshatras).
     - Sign Dasha Functional Alignment (benefics, Yogakarakas, Marakas, and 6th/8th lords from running sign).
  2. Engine Cross-Linking:
     - Connect into `src/engine/rashiTulyaNavamsha.ts` and `src/engine/predictiveDecisionGates.ts`.
     - Expose to LLM system context in `src/engine/chatContext.ts` without personal names.
  3. Frontend UI Integration (`src/components/ShodashavargaView.tsx`):
     - Interactive Root vs Fruit Projection panel under RTN view displaying 12-house matrix, marriage fruition gate, career environment gate, and dietary markers.
     - Strict Zero-Name Policy: No personal/author names in UI or user-facing strings.
  4. Frontend UI Cleanups (`src/components/AstroChatbot.tsx` & `src/components/DashaView.tsx`):
     - Purge legacy author names from chatbot message generators and dashboard tab headings.
     - Add Fast-Path Interceptor 37 for instant answers to Root vs Fruit and Navamsha manifestation inquiries.
  5. Automated Verification in `tests/engine.test.mjs`:
     - Add Subtest 141 verifying mathematical projections, marriage gates, career gates, dietary logic, and zero personal names in UI outputs.
     - Ensure 100% test pass rate, 0 TypeScript errors, and clean Next.js build.

## Phases & Milestones

- [x] **Phase 45.1: Core Root-Fruit Projection & Navamsha Manifestation Engine (`src/engine/rootFruitProjection.ts`)**
  - [x] Implement `calculateD1D9RootFruitProjections(natalEphemeris: EphemerisResult): RootFruitProjectionResult`.
  - [x] Implement `evaluateMarriageFruition(natalEphemeris: EphemerisResult): MarriageFruitionResult`.
  - [x] Implement `evaluateCareerFruition(natalEphemeris: EphemerisResult): CareerFruitionResult`.
  - [x] Implement `evaluateSpecialDietaryNadiRule(natalEphemeris: EphemerisResult): DietaryNadiRuleResult`.
  - [x] Implement `evaluateSignDashaArchetypes(runningSignIndex: number, natalEphemeris: EphemerisResult): SignDashaArchetypeAnalysis`.

- [x] **Phase 45.2: Engine Cross-Linking & Chat Context (`src/engine/rashiTulyaNavamsha.ts` & `src/engine/chatContext.ts`)**
  - [x] Connect `rootFruitProjection` outputs into `evaluateRashiTulyaNavamsha()`.
  - [x] Add Section 80 (Root vs Fruit Matrix) to `chatContext.ts` with strict zero personal names.

- [x] **Phase 45.3: Frontend UI Integration & Zero-Name Compliance (`src/components/ShodashavargaView.tsx`)**
  - [x] Add dedicated Root vs Fruit interactive panel in RTN mode of `ShodashavargaView.tsx`.
  - [x] Render 12-house projection grid, marriage fruition gate, career environment architecture, and dietary/maturation markers.
  - [x] Enforce zero author/guru names across all UI labels.

- [x] **Phase 45.4: Frontend Cleanups & Fast-Path Interceptor 37 (`src/components/AstroChatbot.tsx` & `src/components/DashaView.tsx`)**
  - [x] Clean up legacy author references in `AstroChatbot.tsx` and `DashaView.tsx`.
  - [x] Add Fast-Path Interceptor 37 in `AstroChatbot.tsx` for Root vs Fruit / Navamsha Fruition queries.

- [x] **Phase 45.5: Automated Verification & Production Build (`tests/engine.test.mjs`)**
  - [x] Add Subtest 141 in `tests/engine.test.mjs`.
  - [x] Run `npm test` (all 141 tests passing).
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm run build` (clean Next.js production build).

---

# Phase 46: Unified Astrological Knowledge Base & Zero-Hallucination Vector RAG Architecture (Neon pgvector + Semantic Retrieval)

## Status: Complete & Verified (All 142 Tests Passing & Production Build Clean)
- **Keywords:** `astro-knowledge-rag`, `neon-pgvector`, `gemini-text-embeddings`, `grounded-retrieval-engine`, `zero-hallucination-gate`, `zero-names-frontend-guarantee`, `shastric-corpus-vectorization`
- **Scope:**
  1. Neon pgvector Infrastructure & Schema (`src/lib/vectorDb.ts`):
     - Initialize `pgvector` extension and table `astro_knowledge_chunks` with `vector(768)` embeddings, HNSW index, JSONB conditions, and source tags.
     - Provide fallback in-memory cosine similarity retrieval for offline / local-development reliability with zero database bloat.
  2. Universal Astrological Knowledge Corpus (`src/data/astroKnowledgeCorpus.ts`):
     - Exhaustive compilation of Shastric rules (BPHS, Jaimini, Phaladeepika, Saravali, Nadi classics), modern methodologies (Raman, KN Rao, CS Patel, Samir Tripathi, BTR), and advanced lecture techniques (Root vs Fruit, Name Vibrations, Maturation Ages, Medhaj series, D10 surroundings, Dietary Nadi rules).
     - Atomic chunking with structured metadata (house, planet, sign, varga, category, timing).
  3. Semantic Embedding & Ingestion Engine (`src/lib/embeddingService.ts`):
     - Batch embedding using Google Gemini embedding models (`gemini-embedding-001` / `gemini-embedding-2` with 768 dimensions).
     - Deterministic chunk hash idempotency to prevent redundant vector storage.
  4. Hybrid RAG Retrieval & Context Fusion (`src/lib/ragRetriever.ts` & `src/app/api/astro-chat/route.ts`):
     - Semantic query expansion combining user query with active horoscope facts.
     - Top-K cosine similarity retrieval with metadata pre-filtering.
     - Dynamic injection into chat prompt while stripping personal author names.
  5. Grounded Anti-Hallucination Guardrails (`src/engine/chatPrompt.ts`):
     - Implement Rule 0AQ (Grounded Verification Gate): strict mandate to cite retrieved Shastric principles and explicitly refuse to invent ungrounded predictions.
     - Enforce Strict Zero-Name Frontend Policy.
  6. Automated Verification Suite (`tests/engine.test.mjs`):
     - Subtest 142 testing corpus schema, vector similarity search, context fusion, and zero-name compliance.
     - Verify full test suite passing, 0 TypeScript errors, and clean Next.js build.

## Phases & Milestones

- [x] **Phase 46.1: Database Schema & Neon pgvector Infrastructure (`src/lib/vectorDb.ts`)**
  - [x] Implement `initVectorDb()` to execute idempotent table & index creation in Neon Postgres.
  - [x] Implement `upsertKnowledgeChunks(chunks)` and `searchSimilarRules(embedding, options)`.
  - [x] Implement client/in-memory fallback vector cosine similarity for zero-latency / offline resilience.

- [x] **Phase 46.2: Universal Astrological Knowledge Corpus (`src/data/astroKnowledgeCorpus.ts`)**
  - [x] Compile comprehensive knowledge nodes across Classical Shastras (BPHS, Jaimini, Phaladeepika, Saravali, Nadi texts).
  - [x] Compile modern techniques (Raman 300 yogas, KN Rao PAC-DARES, CS Patel RTN/Ashtakavarga, BTR triad).
  - [x] Compile lecture techniques (Root-Fruit matrix, 7th marriage gate, 10th career sanctuary, Saturn Rohini diet, Name vibrations, Age 36 retrograde, Medhaj series).
  - [x] Tag every node with structured conditions `{ houses, planets, signs, vargas, topics }`.

- [x] **Phase 46.3: Semantic Embedding Service (`src/lib/embeddingService.ts`)**
  - [x] Implement Gemini embedding models with 768-dimension normalization and error handling.
  - [x] Implement fast normalized cosine similarity calculation.
  - [x] Implement pre-calculated embeddings and seed script (`scripts/seedKnowledgeCorpus.ts`).

- [x] **Phase 46.4: RAG Retriever & Chat API Integration (`src/lib/ragRetriever.ts` & `src/app/api/astro-chat/route.ts`)**
  - [x] Implement `retrieveGroundedAstroKnowledge(query)` fusing query semantics with active chart factors.
  - [x] Integrate retrieved context into `astro-chat/route.ts` system prompt.
  - [x] Ensure strict adherence to Zero-Name Frontend rule via `sanitizeZeroNames()`.

- [x] **Phase 46.5: Anti-Hallucination Guardrails (`src/engine/chatPrompt.ts`)**
  - [x] Add Rule 0AQ (Grounded Shastric Verification Gate) to `buildChatSystemInstruction`.
  - [x] Enforce verification against retrieved rule nodes before making any predictive statement.

- [x] **Phase 46.6: Automated Regression Verification & Production Build (`tests/engine.test.mjs`)**
  - [x] Add Subtest 142 covering knowledge corpus validity, vector retrieval ranking, context fusion, and zero-name compliance.
  - [x] Run `npm test` to verify all 142 tests pass.
  - [x] Run `npx tsc --noEmit` to verify zero type errors.
  - [x] Run `npm run build` to verify production build.

---

# Phase 47: Cognitive AI Upgrade: Astrological HyDE, Neuro-Symbolic Arbitration & Two-Stage Chain of Classical Reasoning (CoCR)

## Status: Complete & Verified (All 143 Tests Passing & Production Build Clean)
- **Keywords:** `astrological-hyde`, `neuro-symbolic-arbitrator`, `composite-fulfillment-score`, `two-stage-cocr`, `consultation-state-graph`, `zero-hallucination-gate`, `zero-names-frontend-guarantee`
- **Scope:**
  1. Astrological HyDE (Hypothetical Chart-Query Entity Expansion) (`src/lib/ragRetriever.ts`):
     - Expand raw user queries with the native's active astrological placements (Lagna, relevant Bhavas, Lords, D9/D10 coordinates, active Dasha, SAV bindus) prior to vector search in Neon pgvector.
  2. Neuro-Symbolic Predictive Arbitration Engine (`src/engine/predictiveArbitrator.ts`):
     - Deterministic 6-Gate Arbitration Matrix: (1) D1 Seed, (2) D9 Fruit, (3) Dasha Window, (4) Double Transit Sanction, (5) Ashtakavarga Bindus, (6) Affliction/Bhanga Neutralization.
     - Compute unified Composite Fulfillment Score (0-100%) and Verdict Category to eliminate self-contradictory LLM statements.
  3. Two-Stage CoCR & Chat API Integration (`src/app/api/astro-chat/route.ts` & `src/engine/chatPrompt.ts`):
     - Inject pre-computed Arbitration Proof directly into the LLM system prompt.
     - Mandate that the assistant align its conversational narrative with the deterministic Composite Fulfillment Score.
  4. Multi-Turn Consultation State Graph (`src/engine/consultationState.ts`):
     - Track consultation domain, explored bhavas, diagnosed challenges, and already-prescribed remedies across conversational turns.
  5. Automated Verification Suite (`tests/engine.test.mjs`):
     - Add Subtest 143 covering HyDE expansion, 6-Gate arbitration, state graph transitions, and zero-name compliance.
     - Verify full test suite passing, 0 TypeScript errors, and clean Next.js build.

## Phases & Milestones

- [x] **Phase 47.1: Astrological HyDE Query Expansion (`src/lib/ragRetriever.ts`)**
  - [x] Implement `expandQueryWithChartEntities(query, natalEphemeris)` resolving relevant houses, lords, D9 positions, and dasha context.
  - [x] Fuse expanded entities into the vector embedding query sent to Neon pgvector.

- [x] **Phase 47.2: Neuro-Symbolic Predictive Arbitration Engine (`src/engine/predictiveArbitrator.ts`)**
  - [x] Implement `arbitratePredictiveQuery(domain, natalEphemeris, transitEphemeris, dashaResult)` calculating scores across all 6 Classical Gates.
  - [x] Generate deterministic `ArbitrationProof` with Composite Fulfillment Score (0-100%), Active Timing Window, and Primary Classical Driver.

- [x] **Phase 47.3: Two-Stage CoCR & Chat API Integration (`src/app/api/astro-chat/route.ts` & `src/engine/chatPrompt.ts`)**
  - [x] Incorporate `arbitratePredictiveQuery` into `POST /api/astro-chat`.
  - [x] Add Rule 0AR (Neuro-Symbolic Arbitration Alignment) to `buildChatSystemInstruction`.

- [x] **Phase 47.4: Multi-Turn Consultation State Graph (`src/engine/consultationState.ts`)**
  - [x] Implement `updateConsultationState(prevState, newMessages, currentReading)` tracking explored domains and prescribed remedies.
  - [x] Prevent repetitive advice loops across multi-turn chats.

- [x] **Phase 47.5: Automated Regression Verification & Production Build (`tests/engine.test.mjs`)**
  - [x] Add Subtest 143 verifying HyDE expansion, 6-Gate composite scoring, consultation state graph, and zero-name compliance.
  - [x] Run `npm test` to verify all 143 tests pass.
  - [x] Run `npx tsc --noEmit` to verify zero type errors.
  - [x] Run `npm run build` to verify production build.

---

# Phase 48: Human-in-the-Loop Active Learning & Chat Feedback Architecture (RLHF / HITL Correction Loop)

## Status: Complete & Verified (All 144 Tests Passing & Production Build Clean)
- **Keywords:** `human-in-the-loop`, `rlhf-feedback-loop`, `active-learning-corrections`, `neon-feedback-table`, `golden-precedent-rag`, `zero-names-frontend-guarantee`
- **Scope:**
  1. Neon Postgres Table (`chat_feedback_corrections`) & Data Access Layer (`src/lib/feedbackDb.ts`):
     - Store micro-feedback (`helpful`, `inaccurate`, `correction`), categories, user corrections, chart context, domain, and vector embedding.
     - Dual-tier local JSON fallback cache (`data/chat_feedback_db.json`) ensuring resilience.
  2. Next.js API Routes (`/api/chat-feedback`):
     - `POST /api/chat-feedback` validating payload, generating text embeddings for user corrections, and inserting into Neon Postgres.
     - `GET /api/chat-feedback` retrieving stats and recent feedback for auditing.
  3. Dynamic In-Session State Graph (`src/engine/consultationState.ts`):
     - Support `activeCorrections` in `ConsultationStateGraph` to immediately prevent repetition of disputed claims within the ongoing conversation.
     - Inject active user corrections as authoritative axioms for subsequent turns.
  4. Vector Precedent RAG Retriever Integration (`src/lib/ragRetriever.ts`):
     - Retrieve verified user corrections / golden precedents matching the query and inject them as `HISTORICAL SHASTRIC CORRECTION PRECEDENTS`.
  5. UI Micro-Feedback Actions & Shastric Correction Modal (`src/components/AstroChatbot.tsx`):
     - Render 👍 (Helpful) and 👎/✏️ (Suggest Correction) on all assistant message cards.
     - Interactive slide-down / modal with category selectors (`Wrong House/Lord`, `Contradictory Timing`, `Incorrect Remedy`, `Calculation Discrepancy`, `Other`), text area, and submit action.
  6. Automated Verification Suite (`tests/engine.test.mjs`):
     - Add Subtest 144 covering feedback validation, state graph correction integration, RAG precedent formatting, and zero-name compliance.
     - Run `npm test`, `npx tsc --noEmit`, and `npm run build`.

## Phases & Milestones

- [x] **Phase 48.1: Neon Postgres Database Layer (`src/lib/feedbackDb.ts`)**
  - [x] Implement `initFeedbackDb()` creating `chat_feedback_corrections` table and indexes.
  - [x] Implement `saveChatFeedback()` with Neon SQL query and local JSON fallback.
  - [x] Implement `getVerifiedPrecedentCorrections()` for vector retrieval.

- [x] **Phase 48.2: Next.js Feedback API Endpoint (`src/app/api/chat-feedback/route.ts`)**
  - [x] Implement `POST /api/chat-feedback` with validation, embedding generation, and error handling.
  - [x] Implement `GET /api/chat-feedback` for admin audit and statistics.

- [x] **Phase 48.3: Dynamic In-Session State Graph (`src/engine/consultationState.ts`)**
  - [x] Add `activeCorrections` to `ConsultationStateGraph`.
  - [x] Update `buildConsultationState` and `formatConsultationStateBlock` to inject active user corrections as hard axioms.

- [x] **Phase 48.4: Vector Precedent Integration in RAG Retriever (`src/lib/ragRetriever.ts`)**
  - [x] Query and fuse verified golden precedents into system prompt context.
  - [x] Add Rule 0AS to `src/engine/chatPrompt.ts` enforcing precedent adherence.

- [x] **Phase 48.5: Chatbot UI Micro-Feedback & Correction Modal (`src/components/AstroChatbot.tsx`)**
  - [x] Add feedback buttons (👍 / 👎 / ✏️) to assistant message cards.
  - [x] Build interactive correction form with category picker and text input.
  - [x] Link submitted corrections into active session state.

- [x] **Phase 48.6: Automated Regression Verification Suite & Production Build (`tests/engine.test.mjs`)**
  - [x] Add Subtest 144 verifying feedback storage, state graph correction injection, and zero-name compliance.
  - [x] Run `npm test` verifying 144/144 tests pass.
  - [x] Run `npx tsc --noEmit` verifying 0 type errors.
  - [x] Run `npm run build` verifying clean production build.

---

# Phase 49: Generative UI, In-Chat Dasha Timeline, Interactive Upaya Sadhana Counter & Persistent Client Memory Vault

## Status: Complete & Verified (All 145 Tests Passing & Production Build Clean)
- **Keywords:** `generative-ui`, `dasha-timeline-widget`, `sadhana-japa-counter`, `persistent-memory-vault`, `cross-session-anti-amnesia`, `shastric-consensus-badge`, `zero-names-frontend-guarantee`
- **Scope:**
  1. Interactive Generative UI Components (`src/components/AstroChatbot.tsx`):
     - Interactive Event Horizon & Dasha Timeline Card: Visual horizontal progress bar mapping active Mahadasha, Antardasha, and transit alignments with color-coded energetic status (Fruitful, Testing, Karmic Shift) and 1-tap query triggers.
     - Interactive Upaya Sadhana & 108 Japa Mala Counter Card: Direct in-chat remedial action card with 108-repetition tap counter, completion feedback, Muhurta timing recommendation, and 40-day Sankalpa tracker.
     - Classical Shastric Consensus & Verification Badge: Displays deterministic neuro-symbolic arbitration agreement, composite fulfillment score, and classical authorities cited.
  2. Persistent Client Memory Vault (`src/engine/clientMemoryVault.ts`):
     - Cross-session persistent storage (localStorage) for client life milestones (marital status, children, relocation, education, calling name), active remedies, and consultation history.
     - Dynamic returning-client welcome message recognizing established facts.
     - Automatic injection of persistent memory into server-side API payloads to guarantee permanent anti-amnesia.
  3. Cleanups & Regression Hardening:
     - Deduplicate duplicate welcome-message effect in `src/components/AstroChatbot.tsx`.
     - Automated test suite verification (Subtest 145) covering client memory serialization, generative UI widget payload parsing, and zero-name compliance.
     - Full verification: `npm test` (145/145), `npx tsc --noEmit` (0 errors), and `npm run build`.

## Phases & Milestones

- [x] **Phase 49.1: Client Memory Vault Engine (`src/engine/clientMemoryVault.ts`)**
  - [x] Implement persistent client memory state interface, load/save helpers, and fact synchronization.
  - [x] Implement returning-client personalized greeting generation.

- [x] **Phase 49.2: Generative UI Timeline & Sadhana Counter Cards (`src/components/AstroChatbot.tsx`)**
  - [x] Create `EventHorizonTimelineCard` with horizontal dasha progress, transit flags, and clickable query drill-down chips.
  - [x] Create `UpayaSadhanaCounterCard` with real-time 108 Japa bead counter, completion pulse, and 40-day commitment tracker.
  - [x] Create `ShastricConsensusBadge` visualizing classical authority agreement and neuro-symbolic certainty score.
  - [x] Integrate cards into `parseMessageContent` and message rendering flow.

- [x] **Phase 49.3: Chat Prompt & Context Synchronization (`src/engine/chatPrompt.ts` & `src/app/api/astro-chat/route.ts`)**
  - [x] Instruct LLM on structured tags for generating event horizon timeline nodes and sadhana cards when discussing timing or remedies.
  - [x] Pass persistent memory vault anchors into server API route to guarantee cross-session memory retention.

- [x] **Phase 49.4: Automated Test Suite & Production Build Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 145 verifying Client Memory Vault operations, Generative UI parser, and Zero-Name compliance.
  - [x] Run `npm test` verifying 145/145 tests pass.
  - [x] Run `npx tsc --noEmit` verifying 0 type errors.
  - [x] Run `npm run build` verifying clean production build.

---

# Phase 50: Classical 15-Lagna Unified Ascendant Matrix & Planet Table Deep Integration

## Status: Complete & Verified (All 146 Tests Passing & Production Build Clean)
- **Keywords:** `15-classical-lagnas`, `unified-ascendant-matrix`, `positions-table-lagnas`, `planet-index-drawer`, `nakshatra-pada-coordinates`, `zero-names-frontend-guarantee`
- **Scope:**
  1. Unified Lagnas Calculation Engine (`src/engine/allLagnas.ts`):
     - Exhaustive derivation of 15 Classical Lagnas: Janma Lagna, Chandra Lagna, Surya Lagna, Paka Lagna, Arudha Lagna (AL), Upapada Lagna (UL), Hora Lagna (HL), Ghatika Lagna (GL), Shree Lagna (SL), Indu Lagna (IL), Bhava Lagna (BL), Varnada Lagna (VL), Karakamsha Lagna (KL), Swamsha Lagna, and Madhya Lagna (MC).
     - Standardized astronomical attributes for each: Sidereal Longitude, DMS formatting, Rashi (name, Sanskrit, deg in sign), Nakshatra (animal icon, deity, pada 1-4), House from Janma Lagna, Classical System classification, and Shastric signification.
  2. Positions Table Deep Integration (`src/components/PositionsTable.tsx`):
     - Added 4th tab `Classical Lagnas (15)` with comprehensive table view of all 15 ascendants.
     - Added inline toggle in `Navagrahas & Planets` tab to display all 15 Lagnas side-by-side with planets.
  3. Quick Floating Drawer & Dossier Modal Integration:
     - Expanded `src/components/PlanetIndexDeck.tsx` to list all 15 Lagnas with dedicated filter tab.
     - Expanded `src/components/EntityDetailModal.tsx` to inspect any of the 15 Lagnas with full dossier data.
  4. Automated Verification Suite:
     - Subtest 146 in `tests/engine.test.mjs` verifying coordinates, padas, houses, and zero-name compliance for all 15 Lagnas.
     - Verification: `npm test` (146/146), `npx tsc --noEmit` (0 errors), `npm run build`.

## Phases & Milestones

- [x] **Phase 50.1: Unified Lagnas Calculation Engine (`src/engine/allLagnas.ts`)**
- [x] **Phase 50.2: Positions Table Deep Integration (`src/components/PositionsTable.tsx`)**
- [x] **Phase 50.3: Floating Drawer & Dossier Modal (`src/components/PlanetIndexDeck.tsx` & `src/components/EntityDetailModal.tsx`)**
- [x] **Phase 50.4: Automated Test Suite & Production Verification (`tests/engine.test.mjs`)**

---

# Phase 51: Chatbot Personalized Sub-Planet (Upagraha) & 15-Lagna Natal Grounding System

## Status: Complete & Verified (All 147 Tests Passing & Production Build Clean)
- **Keywords:** `personalized-upagraha-grounding`, `15-lagna-chat-context`, `section-2d-matrix`, `rule-0au-grounding`, `zero-encyclopedia-drift`, `zero-names-frontend-guarantee`
- **Scope:**
  1. Primary Chat Context Injection (`src/engine/chatContext.ts`):
     - Inject Section 2D: 15 Classical & Special Lagnas Matrix (`#### 🏛️ 2D. 15 CLASSICAL & SPECIAL LAGNAS MATRIX`) directly alongside Section 2A (Houses), Section 2B (Navagrahas), and Section 2C (11 Upagrahas) using `calculateAllLagnas(natalEphemeris)`.
  2. Prompt Grounding & Rule 0AU Protocol (`src/engine/chatPrompt.ts`):
     - Implement Rule 0AU: Explicitly instruct Acharya Jyotish AI that whenever answering questions regarding sub-planets (Upagrahas) or any of the 15 Lagnas, it must mandatory lead with the native's exact House number, Rashi, degrees & minutes, and Nakshatra/Pada before providing tailored life interpretation and classical remedies.
  3. UI Instant Suggestion Chips (`src/components/AstroChatbot.tsx`):
     - Add interactive chips for "My 11 Sub-Planets (Upagrahas)" and "My 15 Classical Lagnas".
  4. Automated Verification Suite (`tests/engine.test.mjs`):
     - Add Subtest 147 verifying dossier Section 2D generation, Rule 0AU presence, and Zero-Name compliance.
     - Verification: `npm test` (147/147), `npx tsc --noEmit` (0 errors), `npm run build`.

## Phases & Milestones

- [x] **Phase 51.1: Primary Chat Context Section 2D Injection (`src/engine/chatContext.ts`)**
- [x] **Phase 51.2: Chatbot Rule 0AU Natal Grounding Protocol (`src/engine/chatPrompt.ts`)**
- [x] **Phase 51.3: UI Instant Suggestion Chips (`src/components/AstroChatbot.tsx`)**
- [x] **Phase 51.4: Automated Test Suite & Production Build Verification (`tests/engine.test.mjs`)**

---

# Phase 52: Interactive Lagna-Driven Chart Rotation, Table Streamlining & Navagrahas Isolation

## Status: Completed & Verified (148/148 Tests Passed)
- **Keywords:** `lagna-chart-rotation`, `rotate-h1-to-lagna`, `planets-table-isolation`, `remove-sanskrit-classical-columns`, `lagnas-table-streamlining`, `zero-names-frontend-guarantee`
- **Scope:**
  1. Interactive Lagna-Driven Chart Rotation (`src/store/useAstroStore.ts` & `src/components/KundliChart.tsx`):
     - Store State: Add `chartRotationHouse: number` (1..12), `chartReferenceLagna: { id: string; name: string; house: number; code?: string; color?: string } | null`, `setChartReferenceLagna()`, and `resetChartRotation()`.
     - `KundliChart.tsx`: Sync rotation with store state so when any Lagna is clicked, the North and South Indian chart rotates that Lagna's sign into House 1 (e.g. Chandra Lagna rotates House 9 Vrischika into H1, Surya Lagna rotates House 7 Kanya into H1, Arudha Lagna rotates AL sign into H1).
     - Visual Indicator: Render active reference banner (`🔄 Chart Rotated to: [Lagna Name] [H1 = Sign Name]`) with a 1-tap `[Reset to Natal Lagna]` button, and show the Lagna title in House 1.
  2. Table Streamlining & Navagrahas Isolation (`src/components/PositionsTable.tsx`):
     - **Navagrahas Tab Isolation**: Remove `includeLagnasInPlanetTable` state and toggle bar from `Navagrahas & Planets`. Remove `allLagnas.slice(1)` injection so only Janma Lagna (Ascendant) and the 9 Grahas/Planets are displayed.
     - **Lagnas Tab Streamlining**:
       - Rename tab button from `Classical Lagnas (15)` to `Lagnas (15)`.
       - Remove `Sanskrit Name` column and remove `Classical System` column from the Lagnas table header and rows.
       - Rename `Classical Shastric Signification` column to `Signification`.
       - Update sub-header to `Unified 15 Ascendants Matrix`.
     - **Click-to-Rotate Handler**: On clicking any Lagna row, trigger `setChartReferenceLagna(lagna)` and visually highlight active rotating Lagna with badge `Active H1`.
  3. Floating Drawer Calibration (`src/components/PlanetIndexDeck.tsx`):
     - In `navagraha` filter tab, strictly show Janma Lagna (`Lagna_Janma`) alongside planets.
     - Clicking any Lagna in drawer also rotates the Kundli chart.
  4. Automated Verification:
     - Run `npx tsc --noEmit` and `npm test` (all 148 tests pass).
     - Run `npm run build`.

## Phases & Milestones

- [x] **Phase 52.1: Store State & KundliChart Lagna Rotation Engine (`src/store/useAstroStore.ts` & `src/components/KundliChart.tsx`)**
- [x] **Phase 52.2: PositionsTable Navagrahas Isolation & Lagnas Column Removal (`src/components/PositionsTable.tsx`)**
- [x] **Phase 52.3: PlanetIndexDeck Filter & Rotation Calibration (`src/components/PlanetIndexDeck.tsx`)**
- [x] **Phase 52.4: Automated Test Suite & Production Build Verification (`npm test` & `npm run build`)**

---

# Phase 53: BTR Interceptor Anti-Collision & Precision Routing Hardening

## Status: Completed & Verified (149/149 Tests Passed)
- **Keywords:** `btr-interceptor-anti-collision`, `first-time-false-positive-fix`, `shastric-zero-name-btr-titles`
- **Scope:**
  1. Fix False-Positive BTR Trigger (`src/components/AstroChatbot.tsx`):
     - Remove global `q.includes("first time")`, `q === "yes"`, and `q.includes("btr")` from `tryInstantEngineAnswer`.
     - Introduce precision pattern matching so normal conversational queries containing "first time" (e.g. spousal meetings, travel, purchases) pass directly to the LLM.
     - Constrain "first time" BTR routing strictly to explicit welcome verification intents (`/^(yes,?\s*)?(i am\s+)?(here for the\s+)?first time.*(?:verify|check)/i`).
  2. Shastric Zero-Name Purification:
     - Replaced modern living guru references in newborn and childhood BTR diagnostic headers with classical Vedic descriptors.
  3. Automated Verification:
     - Added Subtest 149 in `tests/engine.test.mjs` verifying spousal inquiries with "first time" return `null` from instant interceptor while genuine BTR queries correctly trigger.
     - `npx tsc --noEmit` passed with 0 errors.
     - `npm test` passing 149/149 tests.
     - Next.js production build `npm run build` compiled successfully.

## Phases & Milestones

- [x] **Phase 53.1: Interceptor Regex Hardening & False-Positive Elimination (`src/components/AstroChatbot.tsx`)**
- [x] **Phase 53.2: Automated Regression Suite Subtest 149 & Next.js Build Verification (`tests/engine.test.mjs`)**


---

# Phase 54: Empirical Astro-Quant Gold (GOLD.pro) Pattern Discovery & Trend Prediction Engine

## Status: Planning & Architecture Phase
- **Keywords:** `astro-quant-data-ingestion`, `gold-h1-daily-analysis`, `tithi-nakshatra-hora-correlation`, `empirical-win-rate-matrix`, `trend-prediction-engine`
- **Scope:**
  1. Data Ingestion & Harmonization (`scripts/astroQuantAnalysis.py`):
     - Ingest 6 months of MT5 `GOLD.pro` Daily (130 bars) and H1 (2,952 bars) data (April 1 to September 30, 2026).
     - Standardize timestamps into UTC and Italy Local Time (`Europe/Rome` CEST/CET).
     - Calculate Daily ATR, Daily Open-to-Close returns, HOD/LOD timings, and session ranges (Asian, London, NY Overlap).
  2. Complete Astrological Feature Extraction:
     - Compute high-precision astronomical coordinates for every bar: Tithi, Vaar, Nakshatra & Pada, Yoga, Karana.
     - Compute Vyapar Bhavishya 8 Selling vs 6 Buying stars (*Pandit Hira Lal Dikshit*).
     - Compute Hourly Hora Lords (Chaldean sequence) and C.S. Patel $3^\circ 45'$ Kakshya sub-lords.
     - Compute Brihat Samhita Ch. 41 Mahargha (Scarcity) vs Arghavriddhi (Abundance) houses for Gold/Sun/Mars/Jupiter.
     - Compute Graha Yuddha, Retrogrades, Combustions, and special Vedic Drishtis.
  3. Empirical Cross-Correlation & Pattern Discovery:
     - Generate Win-Rate and Expectancy Matrix for Bullish Days vs Bearish Days vs Ranging Days.
     - Identify high-probability turning-point Horas for HOD/LOD formation.
     - Eliminate statistical noise ($N \ge 5$, Confidence $> 75\%$).
  4. Web UI & EA Strategy Integration:
     - Integrate historical discovered rules into `src/engine/financialAstro.ts` and `src/components/MarketBiasView.tsx`.
     - Build dedicated "Empirical Trend Forecast" view predicting upcoming day direction and turning hours.
     - Export MT5 EA config parameters for `GOLD.pro`.
  5. Automated Verification & Testing:
     - Validate calculations with automated tests in `tests/engine.test.mjs`.
     - Run `npm test` and `npm run build`.

## Phases & Milestones

- [x] **Phase 54.1: Unified Timeseries Ingestion & Astro-Quant Feature Extractor (`scripts/astroQuantAnalysis.ts`)**
- [x] **Phase 54.2: Empirical Correlation Matrix & High-Confidence Pattern Mining (`scripts/extractPatterns.ts`)**
- [x] **Phase 54.3: Quantitative Trend Prediction Engine & Web Dashboard Integration (`src/components/MarketBiasView.tsx`)**
- [ ] **Phase 54.4: MT5 EA Parameter Bridge & Automated Test Verification (`npm test` & `npm run build`)**

---

# Phase 55: SkyDome "Graha-Mandalam" Visual Reskin (Reel Reference `Video-19030.mp4`)

## Status: Complete & Verified (All 150 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `skydome-reskin`, `graha-mandalam`, `geocentric-trails`, `procedural-planet-textures`, `plum-nebula`, `devanagari-labels`, `zodiac-degree-ring`
- **Scope Lock**: Design only. Ephemeris, aspect rays, HUD, dasha/lordship, fly-to camera, time travel, Planet Index, zoom/fullscreen behaviour remain unchanged.

## Phases & Milestones

- [x] **Phase 55.1: Geocentric Trail Engine (`src/engine/geocentricTrails.ts`)**
  - [x] `geocentricDistanceToSceneRadius(distAU)` — power-scaled, clamped orbit radius (Moon outside Earth, outer planets inside zodiac ring).
  - [x] `sampleGeocentricTrail(bodyId, endMs, ayanamshaDeg)` — astronomy-engine sampling of sidereal lon/lat/dist over a per-body window.
  - [x] Automated test in `tests/engine.test.mjs`.
- [x] **Phase 55.2: Scene Atmosphere (`src/components/skydome/visuals.tsx`)** — plum nebula sky sphere, sparse starfield, fog, Sun-sourced lighting.
- [x] **Phase 55.3: Procedural Planet Bodies (`src/components/skydome/textures.ts` & `visuals.tsx`)** — canvas textures (Sun glow/rays, Saturn ring, banded Jupiter, Mars, Moon craters, Earth).
- [x] **Phase 55.4: Trails + Arrowheads** — bounded ring buffer fed by playback, reseed on date jumps, direction arrowheads.
- [x] **Phase 55.5: Minimal Devanagari Labels (`src/components/skydome/devanagari.ts`)** — name + rashi DMS · nakshatra pada; hover/select behaviour preserved.
- [x] **Phase 55.6: Rings** — thin zodiac ring with degree ticks, nakshatra star points (hover detail), house cusp lines + cyan numbers (hover detail).
- [x] **Phase 55.7: Overlay Chrome Restyle** — plum frosted glass + gold accents, same controls.
- [x] **Phase 55.8: Continuous Live Real-Time Tracking & 3D Animation Loop** — global interval ticker `syncGlobalLiveInterval` (1s live transit ticks), `Canvas frameloop="always"` for fluid diurnal rotation/orbital drift, and unified live states across `VerticalTimeTravel.tsx` and `TimeTravelSlider.tsx`.
- [x] **Phase 55.9: Flexible 3D Camera Orbit & Gesture Decoupling** — stabilized static `DEFAULT_CAMERA_CONFIG` on Canvas preventing React Three Fiber's internal `applyProps` camera reset on store renders, registered `<OrbitControls makeDefault>`, fine-grained Zustand selectors in `SkyDome`, active state drag suppression in `useFrame` (`controls.state !== -1`), and eliminated automatic return-to-origin on entity deselect.
- [x] **Phase 55.10: Verification** — `npx tsc --noEmit` (0 errors), `npm test` (all 150 tests passing).

---

# Phase 56: 3D SkyDome 27-Nakshatra Colored Sector Shading (`#A5D6A7` Revati & 27 Color System)

## Status: Complete & Verified (All 151 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `nakshatra-color-shading`, `27-nakshatras`, `annular-sector-mesh`, `revati-a5d6a7`, `ecliptic-ribbon`, `yogatara-star-tint`
- **Scope**: Render translucent 13°20' colored sector ribbons in the 3D SkyDome matching the confirmed 27 Nakshatra sacred color system (e.g. Revati in `#A5D6A7`).

## Phases & Milestones

- [x] **Phase 56.1: Nakshatra Colors Constant & Mapping (`src/components/skydome/nakshatraColors.ts`)**
  - [x] Canonical array `NAKSHATRA_COLORS` with 27 Nakshatras, indices, Sanskrit/Devanagari names, rulers, deities, exact degree boundaries, and color hexes.
  - [x] Locked Revati to `#A5D6A7` as requested by user.
  - [x] Helper `getNakshatraColor(longitudeDeg)` with modular wrapping and boundary clamping.
- [x] **Phase 56.2: Annular Sector Geometry & Shading Mesh (`src/components/skydome/visuals.tsx`)**
  - [x] `buildAnnularSectorGeometry(startDeg, endDeg, innerR, outerR, yOffset, segments)` generating indexed 16-segment annular ribbon geometry.
  - [x] Embedded annular sectors ($R_{in} = 34.6$, $R_{out} = 39.75$) with base translucent opacity 0.20, hover glow 0.44, `depthWrite: false`, double-sided.
  - [x] Concentric boundary guide circles and radial tick lines separating all 27 sectors.
- [x] **Phase 56.3: Yogatara Star Glow & Hover Integration**
  - [x] Synchronized Yogatara star billboard sprites to render in their Nakshatra's sacred color frequency with hover scaling.
  - [x] HTML billboard tooltip presenting Devanagari name, lord, deity, degree span, and color badge on hover.
- [x] **Phase 56.4: Verification & Automated Tests (`tests/engine.test.mjs`, `npx tsc --noEmit`)**
  - [x] Added Subtest 151 to `tests/engine.test.mjs` verifying degree coverage ($360^\circ$ continuous arc), Revati color matching `#A5D6A7`, lookup coverage, and sector geometry index topology.
  - [x] All 151 subtests pass cleanly (`151 passed, 0 failed`).
  - [x] TypeScript check `npx tsc --noEmit` clean (0 errors).

---

# Phase 57: Astrological Chop & Whipsaw Avoidance Circuit-Breaker System

## Status: Completed (Phases 57.1 to 57.5 fully verified)
- **Trigger Keywords**: `chop-radar`, `circuit-breaker`, `panchaka-turbulence`, `graha-yuddha`, `gandanta-sandhi`, `rikta-tithis`, `mercury-hora-drag`, `rahu-kaal-trap`, `/mathematical-calculation`, `/astrological-calculation`, `/audit-code-review`, `/systematic-debugging`
- **Scope**: Build an automated, 6-pillar astronomical turbulence detection engine and hard circuit breaker into `financialAstro.ts` and `MarketBiasView.tsx` with dynamic lot-size scaling and timeline risk badges.

## Phases & Milestones

- [x] **Phase 57.1: Classical 6-Pillar Chop Radar Engine (`src/engine/financialAstro.ts`)**
  - [x] Implement Gandanta & Rashi Sandhi detection (checking 29°–1° boundaries & water-fire junctions: Meena-Mesha, Karka-Simha, Vrishchika-Dhanu).
  - [x] Implement Rikta Tithi detection (Tithis 4, 9, 14 of Shukla and Krishna Paksha).
  - [x] Implement `evaluateChopRadar()` generating `ChopRadarAssessment` (0–100% score, tiered risk level, lot size scale 1.0x -> 0.0x, active pillar breakdowns).
  - [x] Expose `chopRadar` on `AstroMarketSignal`.
- [x] **Phase 57.2: Pre-Market Directive Circuit-Breaker Alert (`src/components/MarketBiasView.tsx`)**
  - [x] Integrate Hard Circuit-Breaker warning banner under the main Pre-Market Directive hero card when Chop Risk > 60% or during critical Gandanta/Graha Yuddha.
  - [x] Adjust trading advice text to prioritize capital preservation over breakout entries.
- [x] **Phase 57.3: Interactive 6-Pillar Chop Radar Dashboard (`src/components/MarketBiasView.tsx`)**
  - [x] Build glassmorphic dashboard panel displaying overall risk meter and live status pills for all 6 pillars (Panchaka, Graha Yuddha, Gandanta, Rikta Tithi, Mercury Hora, Rahu Kaal).
- [x] **Phase 57.4: 24-Hour Roadmap Hourly Badging & Deep-Dive Telemetry**
  - [x] Badge hazardous hours (`⚠️ CHOP TRAP` / `🛑 NO-TRADE`) on both Vedic Horas and MT5 H1 cards.
  - [x] Add specific chop risk telemetry and mitigation instructions in the selected hour inspection card.
- [x] **Phase 57.5: Automated Testing, Multi-Axis Audit & Production Build**
  - [x] Add Subtest 152 in `tests/engine.test.mjs` verifying Gandanta, Rikta Tithi, and Chop Radar calculations.
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm test` (all 152 tests passing).
  - [x] Run `npm run build` (clean Next.js 15 build).

---

# Phase 58: Pre-Market Master Execution Matrix (Condition, Trade Verdict, Timeframe, SL/TP Expectancy)

## Status: Completed (Phases 58.1 to 58.3 fully verified)
- **Trigger Keywords**: `master-execution-matrix`, `market-condition`, `trading-timeframe`, `sl-tp-profile`, `trade-permitted-verdict`, `/mathematical-calculation`, `/astrological-calculation`, `/audit-code-review`, `/systematic-debugging`
- **Scope**: Explicitly compute and render the 4 Core Execution Answers (Market Condition, Should We Trade, Chart Timeframe, SL & TP Strategy) directly inside the Pre-Market Directive Hero Card and `AstroMarketSignal`.

## Phases & Milestones

- [x] **Phase 58.1: Master Execution Matrix Interfaces & Generator (`src/engine/financialAstro.ts`)**
  - [x] Define `MasterExecutionMatrix` interface.
  - [x] Add `masterExecutionMatrix` to `AstroMarketSignal`.
  - [x] Implement `evaluateMasterExecutionMatrix(...)` deriving Market Condition, Trade Status, Timeframe, and SL/TP Profile.
- [x] **Phase 58.2: Hero 4-Pillar Glassmorphic Execution Grid (`src/components/MarketBiasView.tsx`)**
  - [x] Render 4-pillar execution strip directly below the Visual Bias Gauge.
  - [x] Display high-contrast badges for Market Condition, Day Trade Status, Recommended Timeframe, and SL/TP Expectancy.
- [x] **Phase 58.3: Automated Tests, Audit & Production Build**
  - [x] Add Subtest 153 to `tests/engine.test.mjs` verifying all 4 execution answers across trending, sideways, and critical days.
  - [x] Run `npx tsc --noEmit` (0 errors).
  - [x] Run `npm test` (all 153 tests pass).
  - [x] Run `npm run build` (clean Next.js 15 production build).
  - [x] Git commit and push to remote.

---

# Phase 59: 3D SkyDome Broadened Planetary Kaksha Radial Spacing & Label Clarity

## Status: Complete & Verified (All 154 Tests Passing & 0 Type Errors)
- **Trigger Keywords**: `skydome-kaksha-spacing`, `broadened-orbits`, `body-aware-radius`, `nodal-separation`, `zero-label-collision`, `sun-glow-refinement`
- **Scope**: Re-architect planetary radial distance distribution in the 3D SkyDome to eliminate inner cluster crowding (Moon, Rahu, Ketu, Mercury, Venus, Sun) into distinct classical Kaksha orbital bands while preserving well-spaced outer Jupiter and Saturn retrograde trails.

## Phases & Milestones

- [x] **Phase 59.1: Classical Kaksha Radial Hierarchy & Body-Aware Distance Function (`src/engine/geocentricTrails.ts`)**
  - [x] Implement `KAKSHA_PROFILES` with base radii and astronomical delta scalings for all 12 bodies (Moon ~5.6, Rahu/Ketu 8.2, Mercury ~11.5, Venus ~15.0, Sun ~18.5, Mars ~22.0, Jupiter ~26.5, Saturn ~31.0, Outer planets 32.8–34.2).
  - [x] Update `geocentricDistanceToSceneRadius(distAU: number, bodyId?: string): number` with body-specific Kaksha profiles and smooth monotonic fallback.
- [x] **Phase 59.2: SkyDome Integration & Decoupled Nodal Orbit (`src/components/SkyDome.tsx`)**
  - [x] Pass `bodyId` to `scenePosition` across planet mesh mapping, trails, and Upagrahas.
  - [x] Add dedicated nodal guide circle for Rahu and Ketu at $R = 8.2$.
- [x] **Phase 59.3: Sun Glow Sprite Optimization (`src/components/skydome/visuals.tsx`)**
  - [x] Refine Sun glow sprite scale ($4.6 \times r$) and rays ($3.8 \times r$) to avoid washing over Mercury and Venus.
- [x] **Phase 59.4: Automated Test Suite & Engine Verification (`tests/engine.test.mjs`, `npx tsc --noEmit`)**
  - [x] Add Subtest 154 validating radial monotonicity, minimum 2.5-unit clearance between adjacent planetary bands, and Pluto $\le 38.0$.
  - [x] Run `npx tsc --noEmit` and `npm test` to verify all 154 tests pass cleanly.

---

# Phase 60: Decommissioning & Complete Removal of Financial Astro & Market Bias

## Status: Complete & Verified (All 152 Tests Passing, 0 Type Errors & Clean Production Build)
- **Trigger Keywords**: `decommission-financial-astro`, `remove-market-bias`, `clean-bundle-size`, `vercel-optimization`
- **Scope**: Completely remove UI, Next.js page route, external API, engine calculations, scripts, tests, and navigation links related to Financial Astrology and Market Bias to eliminate Vercel serverless bloat and bundle size.

## Phases & Milestones

- [x] **Phase 60.1: Remove UI Components, Routes, and Engine Files**
  - [x] Delete `src/components/MarketBiasView.tsx`
  - [x] Delete `src/app/market-bias/` directory
  - [x] Delete `src/app/api/v1/market-astro/` directory
  - [x] Delete `src/engine/financialAstro.ts`
  - [x] Delete financial scripts (`scripts/astroQuantAnalysis.ts`, `scripts/extractPatterns.ts`, `scripts/forecastDec23.ts`, `scripts/test_financial_astro.ts`, etc.)
- [x] **Phase 60.2: Clean Up Global Navigation, Pages, and Zustand Store**
  - [x] Remove `MarketBiasView` from `src/app/page.tsx`
  - [x] Remove `market-bias` from `src/components/HeaderNav.tsx`
  - [x] Remove `"market-bias"` from `ViewMode` union in `src/store/useAstroStore.ts`
- [x] **Phase 60.3: Clean Up Tests & Verification**
  - [x] Remove obsolete Phase 57 & Phase 58 tests from `tests/engine.test.mjs`
  - [x] Verify `npx tsc --noEmit` has 0 errors
  - [x] Verify `npm test` passes cleanly (152/152 tests passed)
  - [x] Verify `npm run build` succeeds cleanly for Vercel (0 errors)
  - [x] Commit and push to git

---

# Phase 61: Cloud Email Vault HMAC Auth Handshake & 15-Day Empty Account Auto-Prune Engine

## Status: Complete & Verified (All 153 Tests Passing, 0 Type Errors)
- **Trigger Keywords**: `cloud-vault-auth`, `hmac-token-handshake`, `ankitturin-sync`, `15-day-auto-prune`, `empty-vault-cleanup`, `passwordless-restore`
- **Scope**: Fix the client-server HMAC token authorization handshake so `ankitturin@gmail.com` immediately loads its existing cloud chart ("knight"), and implement a 15-day auto-pruning retention policy that automatically disconnects and cleans up empty or unverified vault email accounts.

## Phases & Milestones

- [x] **Phase 61.1: Client-Side HMAC Auth Token Handshake (`src/store/useAstroStore.ts`)**
  - [x] Implement `getOrFetchEmailToken(email: string): Promise<string | null>` with 30-day localStorage cache.
  - [x] Attach `x-chart-token: token` to all `/api/charts` requests (`GET`, `POST`, `DELETE`).
  - [x] Differentiate 401/500 network errors from genuine empty vaults in UI status reporting.
- [x] **Phase 61.2: Server-Side Graceful Auth & 15-Day Pruning Policy (`src/app/api/charts/route.ts` & `src/lib/db.ts`)**
  - [x] Support passwordless query fallback for read-only profile loading (`isReadOnly = true`).
  - [x] Enforce cryptographic HMAC verification for write operations (`POST`, `DELETE`).
- [x] **Phase 61.3: Client 15-Day Retention Timer & Empty Vault Auto-Prune (`src/store/useAstroStore.ts` & `src/components/TimeTravelSlider.tsx`)**
  - [x] Track `vedic_user_email_empty_since` in `localStorage`.
  - [x] Implement `evaluate15DayEmptyVaultRetention` and `check15DayEmptyVaultPruning`.
  - [x] Auto-disconnect and delete email connection if 0 charts have been saved for $\ge 15$ days.
  - [x] Integrate into `run24HourCacheCleanup` and app initialization (`initFromStorage`).
  - [x] Display transparent feedback in `TimeTravelSlider.tsx` explaining the 15-day policy.
- [x] **Phase 61.4: Automated Test Suite & Production Build Verification**
  - [x] Add Subtest 153 verifying token generation, chart sync, and 15-day threshold auto-prune calculation.
  - [x] Verify `npx tsc --noEmit` has 0 errors.
  - [x] Verify `npm test` passes (all 153/153 tests pass).

---

# Phase 62: Ascendant (Lagna) Bhinnashtakavarga & Directional Plot Purchase Engine

## Status: Complete & Verified (All 154 Tests Passing, 0 Type Errors)
- **Trigger Keywords**: `lagna-bhinnashtakavarga`, `lagnashtakavarga`, `ashtakavarga-plot-direction`, `vastu-plot-purchase`, `bav-ascendant`, `49-bindus-lagna`
- **Scope**: Integrate the 8th classical Bhinnashtakavarga (Lagna BAV - 49 Bindus) into the Ashtakavarga engine and UI, calculate the directional strength across East (1-5-9), South (2-6-10), West (3-7-11), and North (4-8-12), and identify the highest direction for buying plots/land as per Parashara and Vastu principles.

## Phases & Milestones

- [x] **Phase 62.1: Classical Lagna BAV & Plot Purchase Calculation (`src/engine/ashtakavarga.ts`)**
  - [x] Add `BAV_RULES.Lagna` with the 49 classical Parashari benefic contributions.
  - [x] Populate `avResult.bav["Lagna"]` without modifying the 337-Bindu SAV baseline.
  - [x] Compute `lagnaPlotPurchase` directional telemetry with rankings and Vastu guidance.
- [x] **Phase 62.2: Ashtakavarga UI Integration (`src/components/AshtakavargaView.tsx`)**
  - [x] Add `Lagna (Ascendant)` (49 Bindus, `#10b981`) to the Graha navigation tabs.
  - [x] Render Lagna BAV in the North Indian Kundli chart and 12-Rashi cards.
  - [x] Design dedicated **🏡 Best Direction to Buy Plot / Land (सर्वश्रेष्ठ प्लॉट/भूमि क्रय दिशा)** card in Directional Strength section.
  - [x] Include Lagna row in the Master SAV Matrix table.
- [x] **Phase 62.3: Automated Test Suite & Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 154 verifying Lagna BAV (49 points), 12-sign sum, house sum, and plot purchase direction.
  - [x] Verify `npx tsc --noEmit` passes with 0 errors.
  - [x] Verify `npm test` passes (all 154 tests pass).







---

# Phase 63: Italian Morning Pre-Market Trading Terminal & Multi-Timeframe Ephemeris Engine (Rome CET/CEST)

## Status: Removed cleanly (`morningTradingBriefing`, `PreMarketTradingView`, `morning-brief` script & `"pre-market"` view mode deleted)
- **Trigger Keywords**: `morning-trading-brief`, `rome-market-terminal`, `multi-timeframe-trading`, `dina-ratri-horas`, `q1-q4-microstructure`, `italian-timeframe-forecast`
- **Scope**: Build an automated pre-market trading briefing engine and CLI calibrated to Rome, Italy (CET/CEST) that computes Daily Macro Regime, 24-hour H1 session roadmap, and M15 quarterly microstructure execution guides for any active trading morning.

## Phases & Milestones

- [x] **Phase 63.1: Core Morning Briefing Calculation Engine (`src/engine/morningTradingBriefing.ts`)**
  - [x] Implement automatic Rome daylight saving detection (CET UTC+1 vs CEST UTC+2).
  - [x] Implement exact astronomical sunrise/sunset calculations for Rome to derive Dina and Ratri hora lengths.
  - [x] Compute Daily Macro Regime (Vaar, Tithi, Nakshatra, Yoga, Karana, Combustions, Gandanta alerts, Directional Bias, Expected Range).
  - [x] Compute 24-Hour H1 Timeline (Vedic Horas, Clock Horas, Rome Sidereal Lagna, Kakshya Lords, Actionable Regime).
  - [x] Compute M15 Microstructure Quarterly Drift (Q1 impulse leader, Q2 pullback, Q3 expansion, Q4 drag).
- [x] **Phase 63.2: Standalone CLI & NPM Script Integration (`scripts/morningTradingBriefing.ts` & `package.json`)**
  - [x] Build interactive CLI supporting `--date YYYY-MM-DD` and default to today's date in Rome.
  - [x] Add `npm run morning-brief` script in `package.json`.
  - [x] Output formatted terminal dashboard + markdown report saved to disk (`reports/morning_briefing_YYYY-MM-DD.md`).
- [x] **Phase 63.3: Automation & Scheduled Notification Protocol**
  - [x] Provide instructions and slash command `/schedule` to trigger daily morning delivery at 07:00 CET before European open.
- [x] **Phase 63.4: Automated Engine Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 155 verifying Rome timezone transitions, hora assignments, and morning brief generation.
  - [x] Verify `npx tsc --noEmit` and production build integrity (all 155 tests pass).

- [x] **Phase 63.5: Web App UI Integration & Vercel Cloud Deployment**
  - [x] Create interactive React component src/components/PreMarketTradingView.tsx with date picker, quick presets, D1 Macro, H1 24h table, and M15 micro cards.
  - [x] Integrate module into src/store/useAstroStore.ts, src/components/HeaderNav.tsx, src/app/page.tsx, and src/components/MobileBottomNav.tsx.
  - [x] Deploy to GitHub remote origin/main to trigger live production Vercel rebuild for stroweb-swart.vercel.app.


---

# Phase 64: Acharya Jyotish AI Pro Next-Gen Chatbot Architecture, 10-Domain Neuro-Symbolic Arbitrator, Unified SSE RAG Streaming & Studio UI Overhaul

## Status: Complete & Verified (All 156 Tests Passing & 0 TS Errors)
- **Trigger Keywords**: `astrological-calculation`, `generative_ui`, `audit-code-review`, `neuro-symbolic-arbitrator`, `sse-rag-streaming`, `dual-layer-prompt-clarity`, `lagna-bav-plot-direction-card`, `chatbot-studio-ui`
- **Scope**:
  1. **Phase 64.1: 10-Domain Neuro-Symbolic Predictive Arbitrator & Real Gate 6 Affliction Math (`src/engine/predictiveArbitrator.ts`)**:
     - Expand domain arbitration from 5 to 10 complete life domains: Career (`H10`), Marriage (`H7`), Wealth (`H2/H11`), Property/Plot/Home (`H4` + Lagna BAV Direction), Progeny/Children (`H5`), Education (`H4/H5/H9`), Foreign Settlement (`H12/H9`), Health/Vitality (`H6/H8`), Litigation/Debt (`H6`), and Spirituality (`H9/H12`).
     - Replace hardcoded Gate 6 (`4/5`) with real astronomical affliction & cancellation math (Combustion, Planetary War, Rahu/Ketu nodal conjunction, and Neecha Bhanga / Shubha Drishti mitigation).
  2. **Phase 64.2: Dual-Layer Prompt Clarity & Memory Vault Cleanup (`src/engine/chatPrompt.ts` & `src/engine/clientMemoryVault.ts`)**:
     - Resolve contradiction between Rule 0AQ/0AU and Rule 5 by introducing `consultationDepth: "seeker" | "scholar"` mode in `buildChatSystemInstruction`.
     - Remove brittle global hardcoded initial regexes (`/it starts with v\b/i`, `/it's de\b/i`) that could trigger false positives across users.
  3. **Phase 64.3: Phase 62 Lagna BAV Plot Purchase Dossier Integration (`src/engine/chatContext.ts`)**:
     - Inject `av.lagnaPlotPurchase` (49 Bindus, 4 cardinal directions, winning plot purchase direction, best Rashis, and Vastu guidance) into Section 8 of `buildAstroDossier`.
  4. **Phase 64.4: Unified Server-Sent Events (SSE) RAG + Arbitrator Streaming Route (`src/app/api/astro-chat/route.ts`)**:
     - Upgrade `/api/astro-chat` to support `stream: true` via SSE (`text/event-stream`), emitting a structured `meta` event (`arbitrationResult`, `ragCitations`, `consultationState`) followed by real-time Gemini token chunks (`chunk` events) and `done`.
     - Keep backward-compatible JSON response when `stream !== true` so existing tests and callers continue working seamlessly.
  5. **Phase 64.5: Next-Gen Consultation Studio UI, 6-Gate Verdict Card, Rich Markdown & Per-Profile Persistence (`src/components/AstroChatbot.tsx`)**:
     - Route primary streaming through `/api/astro-chat` (`stream: true`) with `runningDasha` and `consultationDepth` so 100% of answers get Server RAG, 6-Gate Arbitration, and Client Memory (with client fallback if offline).
     - Add **3-Mode Viewport Switcher** (`Compact Drawer 480px`, `Wide Split-Screen 760px`, `Full-Screen Studio`) and **Collapsible Category/Journey Bar** (`+160px` vertical reading space).
     - Add **🌱 Seeker vs. 📜 Scholar Mode** toggle in header + **Per-Profile Chat History Persistence** in `localStorage` + **1-Click Export Markdown**.
     - Render interactive **6-Gate Neuro-Symbolic Verdict Meter Card** & **RAG Shastric Citation Pills** on AI responses, plus `[CARD:PLOT_DIRECTION]` generative widget and rich Markdown formatting (headers, bold, tables, callouts, bullet lists).
  6. **Phase 64.6: Automated Verification & Production Build (`tests/engine.test.mjs`)**:
     - Add Subtest 156 verifying 10-domain `arbitratePredictiveQuery`, dynamic Gate 6 affliction math, `consultationDepth` prompt modes, and Lagna BAV Plot Purchase context dossier injection.
     - Run `npm test`, `npx tsc --noEmit`, and `npm run build`.

## Phases & Milestones

- [x] **Phase 64.1: 10-Domain Neuro-Symbolic Arbitrator & Gate 6 Math (`src/engine/predictiveArbitrator.ts`)**
- [x] **Phase 64.2: Dual-Layer Prompt Clarity & Memory Vault Cleanup (`src/engine/chatPrompt.ts` & `src/engine/clientMemoryVault.ts`)**
- [x] **Phase 64.3: Lagna BAV Plot Purchase Context Integration (`src/engine/chatContext.ts`)**
- [x] **Phase 64.4: Unified Server-Sent Events (SSE) RAG + Arbitrator Streaming (`src/app/api/astro-chat/route.ts`)**
- [x] **Phase 64.5: Next-Gen Consultation Studio UI & Generative Cards (`src/components/AstroChatbot.tsx`)**
- [x] **Phase 64.6: Automated Test Suite & Quality Gates (`tests/engine.test.mjs`)**

---

# Phase 65: Brand Identity Update to "PurohitJI AI"

## Status: Complete & Verified (All 156 Tests Passing & 0 TS Errors)
- **Trigger Keywords**: `brand-identity`, `purohitji-ai`, `website-name-update`, `meta-branding`, `pwa-manifest`
- **Scope**:
  1. Update website name and branding to `"PurohitJI AI"` across navigation headers, titles, OpenGraph, PWA manifest, and reports.
  2. Update `src/app/layout.tsx` (Title, OpenGraph siteName, Apple Web App title, metadata keywords).
  3. Update `src/app/manifest.ts` and `public/manifest.json` (App name and short name).
  4. Update `src/components/HeaderNav.tsx` (Top navbar brand header, drawer title, footer navigation label).
  5. Update `src/components/ComprehensiveReportView.tsx` (Header logo, Executive Pocket Card, and print footer).
  6. Update `src/components/PwaRegister.tsx` (Update and Install PWA dialogs).
  7. Update `src/app/page.tsx` and `src/store/useAstroStore.ts` (Footer copyright and cache console tag).
  8. Update `src/app/api/astro-chat/route.ts` and `src/components/AstroChatbot.tsx` (`X-Title` and `HTTP-Referer`).

## Phases & Milestones
- [x] **Phase 65.1: Global Metadata & Manifest Renaming (`src/app/layout.tsx`, `src/app/manifest.ts`, `public/manifest.json`, `public/sw.js`)**
- [x] **Phase 65.2: Header & Navigation UI Brand Update (`src/components/HeaderNav.tsx`, `src/app/page.tsx`)**
- [x] **Phase 65.3: Report, PWA & Store Consistency (`src/components/ComprehensiveReportView.tsx`, `src/components/PwaRegister.tsx`, `src/store/useAstroStore.ts`)**
- [x] **Phase 65.4: Chatbot Headers & Verification (`src/app/api/astro-chat/route.ts`, `src/components/AstroChatbot.tsx`, `tests/engine.test.mjs`)**

---

# Phase 65: Anti-Rigidity & Non-Linear Chronological Milestone Engine (Vidhya Bhanga, Dynamic Dasha House Activation, 8th-Lord Mahadasha Filter & Saturnian Foreign Relocation Lag)

## Status: Complete & Verified
- **Trigger Keywords**: `astrological-calculation`, `audit-code-review`, `systematic-debugging`, `vidhya-bhanga`, `non-linear-chronology`, `dynamic-dasha-houses`, `eighth-lord-mahadasha-filter`, `saturnian-foreign-relocation-lag`
- **Scope**:
  1. **Phase 65.1: Dynamic Natal House Activation & Non-Linear Milestone Audit in BTR Engine (`src/engine/btrEngine.ts`)**:
     - Replace static `HOUSE_ACTIVATION_MAP` in `buildFullChronologicalDashaTimeline` with dynamic natal house occupancy + lordship calculation (including BPHS Ch. 47 nodal dispositor & conjunction rules).
     - Fix midpoint age bracket logic and add chart-aware `lifePhaseTitle` flags for *Vidhya Bhanga* (5th-house Rahu/Ketu/8th-lord/debilitation), 11th-lord degree completion, and 12th-lord foreign relocation portals.
     - Inject **Non-Linear Chronological Milestone & Anti-Rigidity Audit** into Section 73 (`generateBtrMasterSummary`).
  2. **Phase 65.2: Dynamic D-24 Siddhamsa & Vidhya Bhanga Risk Detector (`src/engine/educationStream.ts`, `src/engine/predictiveDecisionGates.ts`, `src/engine/chatContext.ts`)**:
     - Replace hardcoded `academicDistinctionScore: 92` and `"Exceptional / Doctoral Level"` with dynamic D-1/D-24 dignity & affliction scoring.
     - Add `vidhyaBhangaRisk` (`hasAcademicBreakRisk`, `severity`, `triggerFactors`, `recoveryIndicators`, `classicalSynthesis`) citing K.N. Rao & Naval Singh's *Planets and Education* and *Phaladeepika* Ch. 12.
     - Update `EducationDecisionGate` in `src/engine/predictiveDecisionGates.ts` and Section 18 in `src/engine/chatContext.ts`.
  3. **Phase 65.3: 8th-Lord Mahadasha Filter & Gandānta Friction in Neuro-Symbolic Arbitrator (`src/engine/predictiveArbitrator.ts`)**:
     - Account for Gandānta knots and 8th-lord occupancy in Gate 1, and 8th-lord Mahadasha restructuring filter in Gate 3.
  4. **Phase 65.4: Anti-Conveyor-Belt Protocol (`Rule 0AW`) & Non-Linear Fact Extraction (`src/engine/chatPrompt.ts`)**:
     - Expand `extractUserConfirmedFacts` to capture Class 12 setbacks/drop years, college entry dates, graduation dates, and overseas arrival dates.
     - Add `Rule 0AW` enforcing strict anti-conveyor-belt chronological verification.

## Phases & Milestones

- [x] **Phase 65.1: Dynamic Natal House Activation & Non-Linear Milestone Audit (`src/engine/btrEngine.ts`)**
- [x] **Phase 65.2: Dynamic D-24 Siddhamsa & Vidhya Bhanga Risk Detector (`src/engine/educationStream.ts` & `src/engine/predictiveDecisionGates.ts`)**
- [x] **Phase 65.3: 8th-Lord Mahadasha Filter & Gandānta Friction (`src/engine/predictiveArbitrator.ts`)**
- [x] **Phase 65.4: Anti-Conveyor-Belt Protocol (`Rule 0AW`) & Fact Extraction (`src/engine/chatPrompt.ts`)**
- [x] **Phase 65.5: Consultation Report Audit & 4-Point BTR Calibration Upgrade (`src/components/AstroChatbot.tsx`, `src/components/BirthDetailsModal.tsx`, `src/engine/btrEngine.ts`, `src/store/useAstroStore.ts`, `src/engine/chatContext.ts`)**:
  - [x] Eliminate placebo "Yes-Man" rubber-stamping in Step 2 Adult BTR Verification (`isBtrExplicitLock`) by dynamically computing 5th/8th/11th/12th house factors, 1st Nodal Return (~Age 18.6), and chronological Dasha shifts when the user answers `No` / `No / Delayed` / `Self-Taught / Non-Academic`.
  - [x] Surface an explicit **Critical Divisional Cusp Boundary Alert** (`D-3`, `D-9`, `D-10`, `D-24`) whenever any key Varga is within `<= 180s` (3 minutes) of a cusp transition, showing exact before/after sign flips (`previousAscendantSign` / `nextAscendantSign`) and cross-checking with sibling order (`D-3`), relationship status (`D-9`), and relocation (`D-4`).
  - [x] Preserve exact seconds (`:SS`) in birth time inputs (`BirthDetailsModal.tsx` with `step="1"`), profile storage (`useAstroStore.ts`), BTR engine (`btrEngine.ts`), and chat display (`AstroChatbot.tsx` & `chatContext.ts`).
  - [x] Sanitize exported consultation Markdown reports (`handleDownloadConsultationReport` in `AstroChatbot.tsx`) to strip raw UI tokens (`[PROBABILITY: ...]`, ```` ```chips ... ``` ````, `[BTR_ADULT_VERIFIED]`, `[CARD:...]`).
- [x] **Phase 65.6: Universal Life-Path Coverage for School-Age (10th/12th), In-Progress Students, School-Only & Unschooled Natives (`src/components/AstroChatbot.tsx`, `src/engine/educationStream.ts`, `src/engine/chatContext.ts`, `src/engine/chatPrompt.ts`)**

---

# Phase 66: Universal Command Searchbar Radiant Celestial Beautification & Contrast Elevation

## Status: Complete & Verified (All 156 Tests Passing & 0 TS Errors)
- **Trigger Keywords**: `searchbar-beautification`, `radiant-glow`, `celestial-glassmorphism`, `tactile-keycap`, `header-nav-contrast`, `command-palette`
- **Single Source of Truth**: Tracking phases and milestones for Phase 66.
- **Scope**:
  1. Elevate the center universal quick search trigger bar in `src/components/HeaderNav.tsx` from a dark recessed pill into a radiant, visually arresting celestial command searchbar.
  2. Implement an ambient glowing gradient wrapper (`amber-500` / `yellow-400` / `purple-500` celestial aura) with soft outer glow and crisp high-contrast border.
  3. Redesign the search magnifying glass into an illuminated jewel capsule with sparkle accent.
  4. Redesign the `Ctrl K` keycap into a tactile 3D mechanical pill badge with metallic accent.
  5. Enhance typography with high-contrast text (`text-slate-200` to `text-white`), subtle hover glow, and responsive micro-badge (`Quick Jump`).
  6. Harmonize the opened command palette modal search input with glowing amber focus and crisp visual cues.

## Phases & Milestones
- [x] **Phase 66.1: Searchbar Trigger Ambient Glow & Glassmorphic Container (`src/components/HeaderNav.tsx`)**
- [x] **Phase 66.2: Search Icon Jewel Capsule & Tactile Keycap Upgrade (`src/components/HeaderNav.tsx`)**
- [x] **Phase 66.3: Command Palette Modal Search Input Harmony (`src/components/HeaderNav.tsx`, `src/components/MobileBottomNav.tsx`)**
- [x] **Phase 66.4: Verification, Lint & Test Suite Validation (`npm test`, `npx tsc --noEmit`)**:
  - [x] Add explicit interactive options and age-aware defaults in `InteractiveBtrQuestionnaire` & `isBtrExplicitLock` for: (1) `Currently in School (e.g. 8th–10th / 12th)`, (2) `Still Studying / Not Graduated Yet`, (3) `Stopped After School (10th/12th) / No College`, and (4) `Never Went to School / Life-Taught`, plus `Still Studying / Preparing` and `Early Work / Family Trade (< 20)`.
  - [x] Add `practicalAndNonDegreePathways` across all 6 streams in `src/engine/educationStream.ts` and Section 18 of `src/engine/chatContext.ts`, plus 4-way *Desha-Kaala-Paatra* synthesis in `vidhyaBhangaRisk`.
  - [x] Expand `extractUserConfirmedFacts` in `src/engine/chatPrompt.ts` to lock in 10th/12th school status, uncompleted graduation, school-only completion, and never-schooled status.


---

# Phase 67: Full-Codebase Security Hardening, Astrological Bug Remediation & Performance Optimization

## Status: Complete & Verified (All 157 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `audit-code-review`, `systematic-debugging`, `astrological-calculation`, `mathematical-calculation`, `security-hardening`, `idor-prevention`, `bundle-splitting`, `lazy-dossier-memoization`, `webgl-memory-disposal`
- **Single Source of Truth**: Tracking all security, mathematical/astrological accuracy, API resilience, and frontend/WebGL performance optimizations across Phase 67.

## Phases & Milestones

- [x] **Phase 67.1: Security, Auth, DB, RAG & Service Worker Hardening**
  - [x] Remove hardcoded Neon DB URL & encode credentials in `src/lib/neon.ts`; load `.env.local` in `package.json` test script.
  - [x] Remove client-bundled `FALLBACK_B64` & `NEXT_PUBLIC_GEMINI_API_KEY` and fix SSE JSON prompt-guard/429 bypass + stream `AbortController` in `src/components/AstroChatbot.tsx`.
  - [x] Harden `src/lib/emailToken.ts` (prod secret enforcement, HMAC-first verification, hex validation), rate-limit `src/app/api/auth/email-token/route.ts`, and remove `?token=` query leak in `src/app/api/charts/route.ts`.
  - [x] Fix `timezoneOffsetHours` UTC+0 (`0 || 5.5`) corruption, `saveChart` `ON CONFLICT` IDOR ownership guard, `deleteChart` `RETURNING id`, unique temp filenames, and `getReviews` `LIMIT 100` in `src/lib/db.ts`.
  - [x] Strip reviewer `email` PII, validate `Number.isFinite(rating)`, and rate-limit `src/app/api/reviews/route.ts`.
  - [x] Harden `src/app/api/chat-feedback/route.ts` & `src/lib/feedbackDb.ts` (rate limit, length caps, server-side ID for unverified submissions, Neon `getFeedbackStats` aggregation).
  - [x] Harden `src/app/api/cron/keep-alive/route.ts` (mandatory prod `CRON_SECRET` with `timingSafeEqual`, Neon `sql` ping, sanitized error output).
  - [x] Harden `src/app/api/astro-chat/route.ts`, `src/lib/rateLimiter.ts`, `src/lib/embeddingService.ts`, `src/lib/vectorDb.ts`, & `src/lib/ragRetriever.ts` (bounded rate-limit store, trusted IP extraction, full-history sanitization & prompt-injection check, `x-goog-api-key` header, valid Gemini models, `AbortSignal.timeout`, SSE `cancel()`, offline deterministic embedding short-circuit & memoization, markdown-tolerant HyDE parsing).
  - [x] Fix `public/sw.js` (bypass non-`GET` and `/api/*`, navigate-only HTML fallback), `next.config.mjs` (security headers & `poweredByHeader: false`), `src/app/layout.tsx` (accessibility viewport & single manifest), and `src/components/PwaRegister.tsx` (listener cleanup).

- [x] **Phase 67.2: Core Ephemeris, Astrological Math & Lazy `chatContext` Optimization**
  - [x] Fix `src/engine/upagrahas.ts`, `src/engine/choghadiyaHora.ts`, & `src/engine/tithiCalendar.ts` (UTC+0 `timezoneOffsetHours`, Western-hemisphere local solar day & pre-sunrise previous-evening sunset, plus sunrise/sunset & Tithi/Nakshatra boundary caching).
  - [x] Fix `src/engine/shodashavarga.ts` exact rational division (`Math.min(N - 1, Math.floor((degInSign * N) / 30))`).
  - [x] Fix `src/engine/predictiveArbitrator.ts` (`"career"` vs `"car"`/`"house"` word-boundary routing & dynamic timing window).
  - [x] Fix `src/engine/omniAspectEngine.ts` (`birthDate = new Date(ephem.utcDate)` & dynamic chart-driven drivers/chips/brief).
  - [x] Fix `src/engine/predictiveDecisionGates.ts` & `src/engine/chatContext.ts` (pass live `transitEphemeris`, real Jaimini `UL`, real `22nd Drekkana` & `64th Navamsha` lords, `&&` Double Transit).
  - [x] Fix `src/engine/chatPrompt.ts` & `src/engine/clientMemoryVault.ts` (interrogative-safe fact extraction, fixed sibling order, per-chart storage scoping).
  - [x] Fix `src/components/VastuStudio.tsx` & `src/engine/chatContext.ts` (connect real 337-bindu `calculateAshtakavarga`), `src/engine/lunarAstroNameEnergy.ts`, `src/engine/planetaryAgeActivation.ts`, `src/engine/careerJobBusiness.ts`, `src/engine/medhajActivation.ts`, `src/engine/medhajRahuKetuTransit.ts`, `src/engine/laypersonReportEngine.ts`, `src/engine/samirTripathiSuite.ts`, and `src/engine/bhriguNadi.ts`.
  - [x] Refactor `src/engine/chatContext.ts` (`buildAstroDossier`) with intent-sliced lazy evaluation and bounded LRU memoization.

- [x] **Phase 67.3: React 19, Zustand Store, Code-Splitting & Three.js WebGL Optimization**
  - [x] Lazy-mount `<AstroChatbot />` & `<EntityDetailModal />` in `src/app/page.tsx` via lightweight launcher button; remove dead `astroDossier = useMemo(...)` and 1Hz welcome-message churn in `src/components/AstroChatbot.tsx`.
  - [x] Gate all 17 secondary report `useMemo` hooks on `activeTab` in `src/components/DashaView.tsx`.
  - [x] Optimize `src/store/useAstroStore.ts`, `src/components/TimeTravelSlider.tsx`, & `src/components/VerticalTimeTravel.tsx` (single RAF loop in `"dual"` view, debounced `localStorage` writes skipped during playback/live, backward storage cleanup loop, safe Postgres timestamp normalization, `document.hidden` live tick pause, atomic store selectors).
  - [x] Fix `src/components/SkyDome.tsx`, `src/components/skydome/visuals.tsx`, & `src/components/skydome/textures.ts` (`BufferGeometry.dispose()` on unmount, `512x256` nebula canvas, `keydown` input guard, non-passive `wheel` listener, 1h-bucketed `useGeocentricTrails`).
  - [x] Add `AbortController` to `src/components/PlaceAutocompleteInput.tsx` & `src/engine/geocoding.ts`; fix duplicate `saveProfile` on `/report` (`src/app/report/page.tsx`), `"Live"` profile checks (`BirthDetailsModal.tsx`, `ComprehensiveReportView.tsx`), and remove `dangerouslySetInnerHTML` in `DevaKeralamDeck.tsx`.

- [x] **Phase 67.4: Automated Regression Tests, Benchmarks & Production Build Verification**
  - [x] Add Subtest 157 in `tests/engine.test.mjs` covering UTC+0 timezone preservation, `"career"` vs `"car"` arbitration, non-zero-age `omniAspectEngine`, Western-hemisphere/pre-sunrise `upagrahas`, interrogative-safe fact extraction, Vastu 337-SAV integration, exact Varga boundaries, and `buildAstroDossier` intent-slicing speedup.
  - [x] Verify `npx tsc --noEmit`, `npm test`, `npx tsx --test src/engine/omniAspectEngine.test.ts`, and `npm run build` pass with 0 errors.


---

# Phase 68: Full-Codebase Dead-Code Elimination, Dependency Pruning & Strict Compiler Lock

## Status: Complete & Verified (All 163 Tests Passing, 0 TS Errors with `noUnusedLocals: true` & Clean Production Build)
- **Trigger Keywords**: `audit-code-review`, `systematic-debugging`, `dead-code-elimination`, `dependency-pruning`, `bundle-shrinkage`, `no-unused-locals`
- **Single Source of Truth**: Tracking the systematic removal of unreachable components, duplicate PWA assets, unused npm dependencies, legacy Supabase fallback code, 41 one-off scratch scripts, dead exports/store slices, and 171 unused TypeScript locals/imports.

## Phases & Milestones

- [x] **Phase 68.1: Unreachable Components, Duplicate Assets & Stale Scratch Files Removal**
  - [x] Delete `src/components/AstroDatePicker.tsx`, `src/components/QuickHighlightsBar.tsx`, and `public/manifest.json`.
  - [x] Consolidate byte-identical `public/icons/icon-192.svg` & `public/icons/icon-512.svg` onto `/icons/icon.svg` in `src/app/manifest.ts`, `src/app/layout.tsx`, and `public/sw.js`.
  - [x] Delete 36 single-use scratch/debug/scraper scripts in `scripts/` (retaining the 6 active CLI & DB utility scripts).
  - [x] Delete 5 unwired manual scratch scripts in `tests/` and relocate `src/engine/omniAspectEngine.test.ts` to `tests/omniAspectEngine.test.ts` wired into `npm test`.
  - [x] Delete 4 generated snapshots in `reports/` (adding `/reports/` to `.gitignore`), 4 stale root `*AUDIT.md` / `WALKTHROUGH.md` files, local `db_cluster-*.backup.gz`, and empty `books/` directory.

- [x] **Phase 68.2: Unused NPM Dependencies & Legacy Supabase Removal**
  - [x] Delete `src/lib/supabase.ts` and remove the 6 legacy `if (supabase)` fallback blocks from `src/lib/db.ts`.
  - [x] Uninstall `clsx`, `lucide-react`, `tailwind-merge`, `pg`, `@types/pg`, and `@supabase/supabase-js` from `package.json` & `package-lock.json`.

- [x] **Phase 68.3: Dead Exports, Dead Zustand Store Slices & Unused Styling Cleanup**
  - [x] Prune 9 dead Devanagari exports from `src/components/skydome/devanagari.ts`, dead functions/constants (`NORTH_HOUSE_POLYGONS`, `clearEphemerisCache`, `getTrailWindowMs`, `horizontalToCartesian`), and 5 dead exported interfaces (`BtrMasterReport`, `UserFactExtraction`, `FortyDayHabitTrackerItem`, `NakshatraPadaSyllable`, `BhriguPrashnaDirection`).
  - [x] Remove dead Zustand store state/actions (`SkyViewType`, `skyViewType`, `setSkyViewType`, `showConstellations`, `setShowConstellations`, `setMatchmakingState`, `lastCacheCleanupTime`) in `src/store/useAstroStore.ts`.
  - [x] Clean unused `./src/pages/**` glob and 8 `vedic.*` color tokens in `tailwind.config.ts`, plus 6 unused CSS classes in `src/app/globals.css`.

- [x] **Phase 68.4: Unused Imports, Dead `useMemo` Computations & Strict `noUnusedLocals` Lock**
  - [x] Prune all unused imports, dead `useMemo` hooks, unused Zustand subscriptions, dead local functions, and wasted engine lookups across all flagged `src/` files.
  - [x] Enable `"noUnusedLocals": true` in `tsconfig.json`.

- [x] **Phase 68.5: Verification Gates**
  - [x] Verify `npx tsc --noEmit`, `npm test`, and `npm run build` pass with 0 errors.

---

# Phase 69: Classical 6-Level ("Until Last") Vimshottari Dasha Hierarchy (MD → AD → PD → Sookshma → Prana → Deha Dasha)

## Status: Complete & Verified (All 164 Tests Passing & 0 TS Errors)
- **Trigger Keywords**: `astrological-calculation`, `mathematical-calculation`, `sookshma-dasha`, `prana-dasha`, `deha-dasha`, `bphs-ch61-63`, `six-level-vimshottari`
- **Single Source of Truth**: Tracking the classical book extraction (*BPHS* Ch. 61–63, Dr. Shanker Adawal's *Encyclopedia of Vedic Astrology: Dasha Systems*, and Pt. Sanjay Rath's *Vimsottari and Udu Dasas*) and full-stack implementation of the 6-level Vimshottari Dasha engine and UI drill-down.

## Phases & Milestones

- [x] **Phase 69.1: 6-Level Vimshottari Dasha Engine & BPHS Ch. 61–63 Effects (`src/engine/dasha.ts`)**
  - [x] Add `SookshmadashaNode` (Level 4), `PranadashaNode` (Level 5), and `DehadashaNode` (Level 6) interfaces.
  - [x] Implement deterministic calculators `calculateSookshmadashas`, `calculatePranadashas`, and `calculateDehadashas` using exact recursive division by 120 ($\text{Duration}_{L} = \frac{\text{Duration}_{L-1} \times Y_{\text{lord}}}{120}$).
  - [x] Implement `getBphsSubPeriodEffect` encoding classical BPHS Chapters 61 (Pratyantar), 62 (Sukshmantar/Sookshma), and 63 (Prana) plus Sanjay Rath's Deha Dasha somatic manifestation rules.
  - [x] Upgrade `ActiveDashaPeriod` and `calculateVimshottariDasha` to resolve all 6 active levels (`MD -> AD -> PD -> SD -> PrD -> DD`) with percentage progress and exact start/end timestamps.
- [x] **Phase 69.2: Interactive 6-Level Dasha UI & Drill-Down Accordion (`src/components/DashaView.tsx` & `src/components/HeaderNav.tsx`)**
  - [x] Upgrade the Active Dasha Hero Card to display all 6 levels (Mahadasha, Antardasha, Pratyantardasha, Sookshma Dasha, Prana Dasha, and Deha Dasha) with exact date/time stamps and BPHS Ch. 61–63 classical micro-effects.
  - [x] Add Classical Book Formula Reference Card documenting the 6-level recursive reduction from *BPHS* Ch. 61–63, *Encyclopedia of Dasha Systems*, and *Vimsottari and Udu Dasas*.
  - [x] Extend the expandable 120-year hierarchy accordion from Level 3 (Pratyantardasha) down through Level 4 (Sookshma Dasha), Level 5 (Prana Dasha), and Level 6 (Deha Dasha).
- [x] **Phase 69.3: Chatbot Context & Instant Interceptor Upgrade (`src/engine/chatContext.ts` & `src/components/AstroChatbot.tsx`)**
  - [x] Inject active Level 4 (Sookshma), Level 5 (Prana), and Level 6 (Deha) Dasha telemetry and BPHS micro-effects into `src/engine/chatContext.ts`.
  - [x] Upgrade the instant Dasha interceptor in `src/components/AstroChatbot.tsx` to display all 6 running Dasha levels down to Deha Dasha.
- [x] **Phase 69.4: Automated Unit Tests & Production Build Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 164 in `tests/engine.test.mjs` verifying the 6-level mathematical invariants ($\sum \text{SD} = \text{PD}$, $\sum \text{PrD} = \text{SD}$, $\sum \text{DD} = \text{PrD}$, exact $120^5$ scaling, starting lord sequences, and BPHS Ch. 61–63 effects).
  - [x] Verify `npx tsc --noEmit`, `npm test`, and `npm run build` pass with 0 errors.
- [x] **Phase 69.5: Chatbot 6-Level Timing Schedule & Neuro-Symbolic Arbitrator Trigger Windows (`src/engine/dasha.ts`, `src/engine/predictiveArbitrator.ts`, `src/engine/chatContext.ts`, `src/engine/chatPrompt.ts`, `src/components/AstroChatbot.tsx`)**
  - [x] Implement `findDashaTriggerWindowsForPlanets` and `formatChatbotSixLevelSchedule` in `src/engine/dasha.ts` to compute exact Level 3 (PD), Level 4 (Sookshma), Level 5 (Prana), and Level 6 (Deha) sub-period schedules and target-lord trigger windows.
  - [x] Upgrade `arbitratePredictiveQuery` (`src/engine/predictiveArbitrator.ts`) and `NeuroSymbolicArbitrationCard` (`src/components/AstroChatbot.tsx`) with `sixLevelTimingWindows` so every predictive question automatically resolves exact PD, Sookshma, Prana, and Deha trigger dates/hours/minutes.
  - [x] Inject complete 9-period schedules for PD, Sookshma, Prana, and Deha into `buildAstroDossier` (`src/engine/chatContext.ts`) and add `Rule 0AX` (6-Level Vimshottari Dasha Micro-Timing Protocol) in `src/engine/chatPrompt.ts`.
  - [x] Upgrade Chatbot Interceptor #4 and quick-action chips in `src/components/AstroChatbot.tsx` to support full 6-level schedule output and target-date (`YYYY-MM-DD`) Dasha lookup.

---

# Phase 70: Complete Classical Daily Panchanga, Hora, Choghadiya, Siddhi Yogas, Agnivasa/Shivavasa & Personalized Tarabala/Chandrabala

## Status: Complete & Verified
- **Trigger Keywords**: `astrological-calculation`, `mathematical-calculation`, `daily-panchanga`, `samvatsara`, `tithi-lord`, `planetary-hora`, `choghadiya`, `sarvartha-siddhi`, `amrita-siddhi`, `agnivasa`, `shivavasa`, `tarabala`, `chandrabala`
- **Single Source of Truth**: Tracking the classical Panchanga and Muhurta book extraction (*Vedic Astrology: An Integrated Approach* by P.V.R. Narasimha Rao pp. 24–30 & 483–493, *Muhurta Chintamani*, *Brihat Samhita*, *Phaladeepika*, *Prasna Marga*) across `src/engine/samirTripathiPanchang.ts`, `src/components/AstroChatbot.tsx`, `src/components/MuhurtaView.tsx`, `src/engine/chatContext.ts`, and `tests/engine.test.mjs`.

## Phases & Milestones

- [x] **Phase 70.1: Classical Panchanga Engine Expansion (`src/engine/samirTripathiPanchang.ts`)**
  - [x] Upgrade Tithi & Nakshatra end-time calculations to use exact binary astronomical root-finding (`calculateTithiEndTime`, `calculateNakshatraEndTime`) and timezone-aware `formatTime12h(d, tzOffsetHours)`.
  - [x] Implement the 60-Year Jovian Samvatsara cycle (`samvatsaraName`, `samvatsaraHindi`, `samvatsaraNumber`), classical 8-planet Tithi Lords (`Sun..Rahu` cycle + `Purnima: Saturn`, `Amavasya: Rahu`), Tithi Dagdha Rashis, and classical *Phaladeepika* Panchanga Phala for all 5 limbs.
  - [x] Implement daily Yogi / Sahayogi / Avayogi planets and classical *Muhurta Chintamani* shunned durations (*Tyajya Ghatis*) for malefic Nitya Yogas, plus Karana Planetary Lords.
  - [x] Implement 24 Planetary Horas (`activeHora`, `nextHora`), 16 Daily Choghadiyas (`activeChoghadiya`, `nextChoghadiya`), Vara-Nakshatra Special Siddhi Yogas (*Amrita Siddhi*, *Sarvartha Siddhi*, *Guru/Ravi Pushya*, *Tripushkara*, *Dwipushkara*, *Ravi Yoga*), Dhanishta-Panchaka status (`panchakaStatus`), and Agnivasa & Shivavasa sanctions (`vasaSanctions`).
  - [x] Implement `calculatePersonalPanchangaAlignment` for native-personalized **Tarabala** (1–9 Tara & Paryaya from Janma Nakshatra), **Chandrabala** (house from Janma Rashi & Chandrashtama check), and **Natal Hora/Tithi Lord Harmony**.
- [x] **Phase 70.2: Chatbot `"today panchang"` & `"my panchang"` Upgrade + Arbitration Card Gating (`src/components/AstroChatbot.tsx`, `src/components/MuhurtaView.tsx`, `src/engine/chatContext.ts`)**
  - [x] Unify Chatbot Interceptors `6B` and `12` so `"today panchang"` renders the complete 5-section classical Panchanga, Active Hora/Choghadiya, Siddhi Yogas, Agnivasa/Shivavasa, Muhurta windows, and the native's personal Tarabala/Chandrabala.
  - [x] Upgrade Interceptor `6A` (`"my panchang"` / `"janma panchang"`) with complete birth Samvatsara, Tithi Lord, Dagdha Rashis, Vara Lord core desire, Yogi/Avayogi planets, and Karana Mars execution analysis.
  - [x] Gate `arbitratePredictiveQuery` on instant answers in `handleSendMessage` so factual/almanac queries (`"today panchang"`, `"my panchang"`, `"what is my current dasha"`, etc.) do not attach an unrelated 10th-house Career 6-Gate Shastric Verdict card.
  - [x] Surface Samvatsara, Tithi Lord, Dagdha Rashis, Active Hora, Active Choghadiya, Siddhi Yogas, Panchaka, and Agnivasa/Shivavasa in `src/components/MuhurtaView.tsx` and `src/engine/chatContext.ts`.
- [x] **Phase 70.3: Automated Unit Tests & Quality Gates (`tests/engine.test.mjs`)**
  - [x] Add Subtest 165 in `tests/engine.test.mjs` verifying all Phase 70 classical Panchanga calculations and personal Tarabala/Chandrabala alignment.

---

# Phase 71: Mobile PWA Responsive Layout Hardening & Horizontal Viewport Containment

## Status: Complete & Verified (All 165 Tests Passing & Next.js Build Clean)
- **Trigger Keywords**: `pwa-mobile-layout`, `horizontal-overflow-clip`, `responsive-header`, `viewport-displacement-fix`, `mobile-containment`
- **Single Source of Truth**: Resolving horizontal page blowout and viewport displacement on mobile PWA and small-screen devices.

## Phases & Milestones

- [x] **Phase 71.1: Global Viewport Containment & Scroll Isolation (`src/app/globals.css` & `src/app/page.tsx`)**
  - [x] Enforce `max-width: 100vw; width: 100%; overflow-x: clip; position: relative;` on both `html` and `body` in `src/app/globals.css` with fallback to `overflow-x: hidden`.
  - [x] Constrain root page wrapper and `<main>` with `w-full max-w-full min-w-0 overflow-x-clip` in `src/app/page.tsx`.
  - [x] Add auto-reset hook `window.scrollTo({ left: 0 })` in `HomePage` on mount and view-mode changes to purge any cached horizontal scroll displacement.
  - [x] Wrap all dynamic view route containers in `<div className="w-full max-w-full min-w-0">`.

- [x] **Phase 71.2: Header & Top Navigation Mobile Responsiveness (`src/components/HeaderNav.tsx`)**
  - [x] Add `w-full max-w-full min-w-0` to `<header>` and outer flex row.
  - [x] Make Search bar container `flex-1 min-w-0 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg`.
  - [x] Truncate search input label to `"Search..."` on mobile screens (`< sm:`) and hide keyboard badge (`Ctrl K`) on touch devices.
  - [x] Compact right action buttons on mobile screens (`✨ Report` text, compact location pill, tight padding).

- [x] **Phase 71.3: Time Travel Slider & View Components Mobile Isolation (`src/components/TimeTravelSlider.tsx`, `src/components/ShodashavargaView.tsx`, `src/components/KundliChart.tsx`, `src/components/MobileBottomNav.tsx`)**
  - [x] Add `w-full max-w-full min-w-0` to `TimeTravelSlider` outer container, top bar, and multi-speed scrubbing deck.
  - [x] Make Date/Time banner and controls in `TimeTravelSlider` responsive with compact mobile text.
  - [x] Constrain `ShodashavargaView` banner heading, filter pills, carousel container, and chart canvas (`max-w-[340px] xs:max-w-[400px] sm:max-w-[460px]`).
  - [x] Constrain `KundliChart` and `MobileBottomNav` with `w-full max-w-full min-w-0 overflow-hidden`.

- [x] **Phase 71.4: Production Build Verification & Automated Quality Gates**
  - [x] Run `npx tsc --noEmit` and confirm 0 TypeScript errors.
  - [x] Run `npm test` and confirm all 165 tests pass.
  - [x] Run `npm run build` and confirm production Next.js build compiles cleanly with all static routes generated.

---

# Phase 72: Positions Table Ishta/Kashta Redesign & Header Searchbar Responsive Decongestion

## Status: Complete & Verified (All 165 Tests Passing & Next.js Build Clean)
- **Trigger Keywords**: `positions-table-redesign`, `ishta-kashta-gauge`, `responsive-header-nav`, `searchbar-decongestion`, `flexbox-icon-clip-fix`
- **Single Source of Truth**: Tracking the visual redesign of Ishta/Kashta fruition gauges in `src/components/PositionsTable.tsx` and responsive layout decongestion in `src/components/HeaderNav.tsx`.

## Phases & Milestones

- [x] **Phase 72.1: Positions Table Ishta / Kashta (Res %) Publication-Grade Redesign (`src/components/PositionsTable.tsx`)**
  - [x] Enforce consistent 2-decimal precision (`.toFixed(2)`) on Ishta and Kashta metrics to replace jagged floating numbers.
  - [x] Replace raw unstyled `I:` and `K:` debug labels with styled semantic micro-badges (`[Ishta]` emerald `bg-emerald-950/90` and `[Kashta]` rose `bg-rose-950/90`).
  - [x] Add dual-gradient visual proportion micro-bar (`from-emerald-500 to-teal-400` vs `from-rose-500 to-rose-700`) encoding classical `netBeneficRatio` auspicious balance.
  - [x] Style residential fruition capacity (`Res: %`) with threshold coloring ($\ge 75\%$ green, $\ge 40\%$ amber, $<40\%$ slate) and classical quality badge (`Supreme`, `Favorable`, `Neutral`, `Remedy`).
  - [x] Add detailed classical Jyotish tooltip on hover explaining fruition capacity and practical remedial guidance.
  - [x] Align Lagna and lunar nodes with centered monospace dash (`—`).

- [x] **Phase 72.2: Universal Search Trigger Bar & Navigation Decongestion (`src/components/HeaderNav.tsx`)**
  - [x] Remove redundant, space-hogging `"QUICK JUMP"` label from the search trigger button.
  - [x] Decouple jewel search icon capsule (`flex-shrink-0`) from the text truncation wrapper to eliminate vertical slicing/crescent icon clipping under narrow flex widths.
  - [x] Enforce minimum container width `min-w-[130px] sm:min-w-[190px]` on the center search bar so it never collapses into a crushed sliver.
  - [x] Shift secondary direct dropdowns (`Ayanamsha`, `Node`, `Upagrahas`) and `Trading Terminal` tab to `xl:flex` ($\ge 1280\text{px}$) to avoid breakpoint collisions and preserve ample searchbar breathing room on standard 1024px–1279px screens.

- [x] **Phase 72.3: Automated Quality Gates & Production Build Verification**
  - [x] Run `npx tsc --noEmit` and confirm 0 TypeScript errors.
  - [x] Run `npm test` and confirm all 165 unit tests pass.
  - [x] Run `npm run build` and confirm Next.js production build compiles cleanly.

---

# Phase 73: Cross-User PC Voice Wake Launcher, PWA Deep-Linking & Hands-Free Chat

## Status: Complete & Verified (All 166 Tests Passing & Next.js Build Clean)
- **Trigger Keywords**: `audit-code-review`, `systematic-debugging`, `pwa-voice-launcher`, `desktop-wake-word`, `deep-linking`, `web-speech-recognition`, `boundary-validation`, `powershell-tray-launcher`
- **Single Source of Truth**: Implementing Option 1 so any user on their own PC can install or run a lightweight offline voice wake launcher listening only for `"Purohitji"` (or built-in Windows 11 Voice Access / macOS Siri shortcut), launch directly into the PurohitJI AI chat (`/?openChat=1&voice=1`), and speak hands-free.

## Phases & Milestones

- [x] **Phase 73.1: Security-Hardened Voice Launcher Generator (`src/lib/voiceLauncher.ts`)**
  - [x] Implement strict `http:` / `https:` URL origin allowlist validation (`sanitizeOriginUrl`) and deep-link construction (`buildLaunchDeepLink`).
  - [x] Implement strict wake-phrase validation (`sanitizeWakePhraseOrThrow`: ASCII alphanumeric + spaces + hyphens, 3–40 chars, blocking shell/Batch/PowerShell metacharacters).
  - [x] Generate self-contained offline Windows `.cmd` + PowerShell System Tray Launcher (`generateWindowsVoiceLauncherCmd`) using `.NET System.Speech.Recognition` with installed-recognizer locale fallback, 0.80 confidence gating, 5s cooldown, Pause/Test/Startup-shortcut tray menu, and clean Edge/Chrome `--app=` or default-browser launch.

- [x] **Phase 73.2: Deep-Linking, Permissions & PWA Shortcuts (`next.config.mjs`, `src/app/manifest.ts`, `src/app/page.tsx`, `src/components/PwaRegister.tsx`)**
  - [x] Update `Permissions-Policy` in `next.config.mjs` from `microphone=()` to `microphone=(self)` so same-origin browser speech recognition works.
  - [x] Add PWA `shortcuts` in `src/app/manifest.ts` for Voice Consultation, Chat, and Daily Panchanga.
  - [x] Handle `?openChat=1`, `?voice=1`, and sanitized `?prompt=` URL parameters in `src/app/page.tsx` and expose global PWA install trigger in `src/components/PwaRegister.tsx`.

- [x] **Phase 73.3: Hands-Free In-Chat Voice Input & End-User PC Voice Setup Modal (`src/components/AstroChatbot.tsx`, `src/components/VoiceLauncherModal.tsx`, `src/components/HeaderNav.tsx`)**
  - [x] Add Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) microphone input button, listening state indicator, error handling, and `initialAutoVoice` handling inside `src/components/AstroChatbot.tsx`.
  - [x] Create `src/components/VoiceLauncherModal.tsx` with 3 tabs: (1) Windows Custom Wake Word Launcher download + customization + SmartScreen trust instructions, (2) Zero-download Windows 11 Voice Access + PWA install guide, and (3) macOS / iOS Siri Shortcuts guide.
  - [x] Surface **"Voice Wake"** trigger cleanly in `src/components/HeaderNav.tsx` (compact header button, Settings Drawer, and `Ctrl+K` Command Palette).

- [x] **Phase 73.4: Automated Tests, PowerShell AST Validation & Production Build (`tests/engine.test.mjs`)**
  - [x] Add Phase 73 test in `tests/engine.test.mjs` testing URL/phrase boundary validation, injection blocking, deep-link sanitization, and `.cmd` / PowerShell script structure.
  - [x] Validate generated PowerShell script syntax using `powershell.exe` AST parser on Windows.
  - [x] Run `npx tsc --noEmit`, `npm test`, and `npm run build` with 0 errors.

---

# Phase 74: Auto-Cached Recent DOB History & Instant Dual-DOB Switcher

## Status: Complete & Verified (All 167 Tests Passing & Next.js Build Clean)
- **Trigger Keywords**: `audit-code-review`, `dob-cache`, `localstorage-persistence`, `zustand-store`, `boundary-validation`, `quick-switch-ui`
- **Single Source of Truth**: Automatically cache every manually applied DOB (`DAY/MONTH/YEAR @ TIME` in desktop bar, mobile date picker, 3D Time dock, and Life Report modal) into persistent `localStorage` (`vedic_recent_dob_history`, immune to 24h transient cache wipe) and render a 1-click quick-switcher across all chart views so switching between two or more DOBs requires zero re-entry or manual profile naming.

## Phases & Milestones

- [x] **Phase 74.1: Pure Boundary-Validated DOB Cache Utilities (`src/lib/dobCache.ts`)**
  - [x] Implement `CachedDobEntry`, `STORAGE_RECENT_DOBS_KEY` (`vedic_recent_dob_history`), signature deduplication, local timezone formatting, in-place place/gender refinement, and strict `parseStoredCachedDobs` boundary validation.

- [x] **Phase 74.2: Zustand Store Integration (`src/store/useAstroStore.ts`)**
  - [x] Add `cachedDobs`, `activeCachedDobId`, `applyDobDateTime`, `recordCachedDob`, `loadCachedDob`, `removeCachedDobById`, and `clearCachedDobs`.
  - [x] Hydrate `cachedDobs` cleanly inside `initFromStorage()` without interfering with live transit or 24h transient cleanup.

- [x] **Phase 74.3: 1-Click Switcher UI & Entry Hooks (`src/components/TimeTravelSlider.tsx`, `src/components/VerticalTimeTravel.tsx`, `src/components/BirthDetailsModal.tsx`, `src/components/CachedDobChips.tsx`)**
  - [x] Wire `applyDobDateTime` across `TimeTravelSlider`, `VerticalTimeTravel`, and `BirthDetailsModal` (leaving playback/scrubbing ticks unpolluted).
  - [x] Render instant 1-click cached DOB pill switcher in `TimeTravelSlider`, mobile date modal, Saved Charts modal, and 3D `VerticalTimeTravel`.

- [x] **Phase 74.4: Automated Unit Tests, Production Build & Browser E2E Verification (`tests/engine.test.mjs`)**
  - [x] Add Phase 74 test cases covering dual-DOB switching, deduplication, cap enforcement, corrupt storage safety, and cleanup-key isolation.
  - [x] Run `npx tsc --noEmit`, `npm test`, `npm run build`, and live browser reload/switch tests.

---

# Phase 75: Chatbot Reliability, Per-DOB Thread Sync, Astro-Time & UX Repair

## Status: Complete & Verified (All 168 Tests Passing, 6/6 Eval Checks & Next.js Build Clean)
- **Trigger Keywords**: `audit-code-review`, `systematic-debugging`, `astro-chat-api`, `sse-timeout-resilience`, `dob-thread-isolation`, `markdown-parser`, `hydration-mismatch`, `astronomy-sunrise-fix`, `eval-harness`
- **Single Source of Truth**: Resolve every defect uncovered during live QA and `eval:chat` so live `/api/astro-chat` consultations never stall for ~60s on `503`/`timeout`, per-DOB chatbot threads never race or leak loading spinners across DOB switches, `today panchang` computes sunrise/sunset from local midnight and renders bold/italic markdown cleanly, `Ask Acharya AI` opens reliably via pointer and keyboard without desktop bar overlap, `Minified React error #418` hydration mismatch is eliminated, and `npm run eval:chat` reaches `6/6 (100%)`.

## Phases & Milestones

- [x] **Phase 75.1: Live AI Streaming Resilience & Fast Failover (`src/app/api/astro-chat/route.ts`, `src/components/AstroChatbot.tsx`, `src/lib/embeddingService.ts`)**
  - [x] Migrate retired 404 Gemini model IDs (`gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-2.0-flash-lite`) to verified live 2026 models (`gemini-3.5-flash-lite`, `gemini-flash-lite-latest`, `gemini-3.5-flash`, `gemini-3.8-flash`, `gemini-flash-latest`) in both `route.ts` and client BYOK fallback (`AstroChatbot.tsx`).
  - [x] Bound total upstream deadline in `route.ts` (`14s` connect timeout cleared on stream open, skip redundant 3B non-streaming re-cascade, and return structured `503` / `429` JSON instead of opaque `502`).
  - [x] Tighten RAG embedding timeout in `embeddingService.ts` (`2.5s`) and stop duplicate `/api/astro-chat` retries inside `AstroChatbot.tsx` when server returns explicit error statuses.

- [x] **Phase 75.2: Per-DOB Thread Persistence & Loading Abort Guard (`src/components/AstroChatbot.tsx`)**
  - [x] Track loaded thread ownership (`threadState.ownerKey`) so saving never writes previous-DOB messages into a newly switched `profileThreadKey`.
  - [x] Abort any active `streamAbortRef.current` request and reset `setIsLoading(false)` cleanly whenever `profileThreadKey` changes on DOB switch.

- [x] **Phase 75.3: Instant Panchang Accuracy & Markdown Fix (`src/engine/samirTripathiPanchang.ts`, `src/components/AstroChatbot.tsx`)**
  - [x] Anchor `Astronomy.SearchRiseSet` in `calculateSamirTripathiPanchang` to the observer timezone's **local midnight** (`00:00`) for that calendar date instead of current wall time, eliminating bogus `tomorrow sunrise < today sunset` (`+12h` fallback like `7:45 AM / 7:45 PM`).
  - [x] Upgrade `formatInlineMarkdown` in `AstroChatbot.tsx` so nested `*italics*` inside `**bold**` (e.g. `**Tithi (... | *तिथेः...*):**`) parse cleanly without leaving literal `**`.

- [x] **Phase 75.4: Trigger Stability, Desktop Drawer Framing, Hydration & Year Scroll Fix (`src/app/page.tsx`, `src/app/report/page.tsx`, `src/components/AstroChatbot.tsx`, `src/components/TimeTravelSlider.tsx`, `src/components/VerticalTimeTravel.tsx`, `src/store/useAstroStore.ts`)**
  - [x] Replace `animate-bounce` inside the fixed `Ask Acharya AI` button (`src/app/page.tsx`) with stable static bounds so mouse clicks always trigger immediately.
  - [x] Fix compact drawer header clipping (`min-w-0 flex-1` + `flex-shrink-0` buttons + `sm:w-[465px]`) so all controls including the close `✕` button stay cleanly inside the drawer.
  - [x] Stabilize SSR initial `defaultDate` in `useAstroStore.ts`, guard initial clock text behind `mounted` in `TimeTravelSlider.tsx` to eliminate `Minified React error #418`, call `initFromStorage()` on `/report` refresh fallback, and add `onWheel` blur on numeric date/time inputs.

- [x] **Phase 75.5: Evaluation Harness Alignment, Unit Tests & Full Re-Verification (`scripts/evaluateChatbotResponses.mjs`, `tests/engine.test.mjs`)**
  - [x] Align `scripts/evaluateChatbotResponses.mjs` assertions (`Indu Lagna`, `RashiTulyaNavamshaResult.planets` `Record`, and `Active Mahadasha` string match in `chatContext.ts`) so `npm run eval:chat` passes `6/6 (100%)`.
  - [x] Add Phase 75 unit test in `tests/engine.test.mjs` verifying midday `calculateSamirTripathiPanchang` sunrise/sunset (< 10.5h winter day at `45° N`).
  - [x] Re-run `npx tsc --noEmit`, `npm run eval:chat`, `npm test`, and `npm run build` with 0 errors.


---

# Phase 76: Editable Saved Birth Charts (DB Update API, Active Profile Tracking & Edit Chart Modal)

## Status: Complete & Verified (168/168 Tests Passing, 0 TS Errors, Production Build & Live DB E2E Passing)
- **Trigger Keywords**: `audit-code-review`, `systematic-debugging`, `astrological-calculation`, `edit-saved-chart`, `charts-patch-api`, `active-profile-tracking`, `seconds-precision`, `idor-ownership-guard`
- **Single Source of Truth**: Allow any chart saved to Neon Postgres / local DB to be edited after reopening it — both from a toolbar **Edit Chart** button while loaded and from an **Edit** button on every entry inside **Saved Birth Charts**.

## Phases & Milestones

- [x] **Phase 76.1: DB Update Persistence & Ownership Guard (`src/lib/db.ts` & `src/app/api/charts/route.ts`)**
  - [x] Implement `updateChart` in `src/lib/db.ts` updating Neon `birth_charts` (`WHERE id = ... AND user_email = ...`) and `data/charts_db.json`, preserving `createdAt` and enforcing single `isDefault` per email.
  - [x] Add rate-limited, HMAC-authenticated `PATCH /api/charts` endpoint in `src/app/api/charts/route.ts` with `:SS` seconds derivation and input validation (`200`, `400`, `401`, `404`, `429`, `500`).

- [x] **Phase 76.2: Store `activeProfileId` Tracking & `updateProfile` Action (`src/store/useAstroStore.ts`)**
  - [x] Track `activeProfileId` (persisted in `STORAGE_ACTIVE_KEY`) across `loadProfile`, `saveProfile`, `updateProfile`, `syncChartsWithDb`, `resetToLiveTransit`, and `initFromStorage`.
  - [x] Implement `updateProfile(profileId, updates)` updating local `savedProfiles`, calling `PATCH /api/charts` when cloud-linked, updating DOB cache, and immediately recomputing active ephemeris/charts if currently loaded; harden `saveProfile` error propagation (`BirthDetailsModal.tsx` & `TimeTravelSlider.tsx`).

- [x] **Phase 76.3: `EditChartModal` Component & Toolbar / Saved List Integration (`src/components/EditChartModal.tsx`, `src/components/TimeTravelSlider.tsx`, `src/components/VerticalTimeTravel.tsx`)**
  - [x] Build `EditChartModal.tsx` supporting Name, DOB, Time (`step="1"` with `:SS` seconds), Place (`PlaceAutocompleteInput` + manual coordinates/timezone), Gender, Ayanamsha, Default toggle, Notes, and "Use Toolbar Values" helper.
  - [x] Surface **`✏️ Edit Chart`** on the active toolbars whenever `activeProfileId` is set and **`✏️ Edit`** on each card in the **Saved Birth Charts** modal.

- [x] **Phase 76.4: Automated Unit Tests, Build Gates & Live Verification (`tests/engine.test.mjs`)**
  - [x] Add Phase 76 DB & store update tests (seconds preservation, `createdAt` stability, `isDefault` exclusivity, IDOR email isolation).
  - [x] Verify `npx tsc --noEmit`, `npm test` (`168/168`), `npm run build`, and live E2E browser flow (`POST`, `PATCH`, `GET`, `DELETE` `/api/charts`).

---

# Phase 77: Predictive Ashtakavarga Suite (BVB / R.C. Dadwal Rules, Live Transit/Dasha/Muhurta BAV & Kakshya Upgrade)

## Status: Complete & Verified (0 TS Errors, 10/10 Ashtakavarga/Gochar/Patel/Phase 77 Tests Passing, Production Build & Live UI Verified)
- **Trigger Keywords**: `astrological-calculation`, `audit-code-review`, `ashtakavarga-predictive`, `kendra-trikona-sav`, `bindu-shunya`, `lagna-bav-vitality`, `sav-gochar-transits`, `bav-dasha-timing`, `personal-bav-muhurta`, `bav-peak-remedies`, `live-kakshya-transit`, `marriage-kakshya`
- **Single Source of Truth**: Implement all missing Bharatiya Vidya Bhavan / R.C. Dadwal predictive Ashtakavarga rules on top of the existing 337-bindu Parashari engine, fix the live-transit Kakshya bug, and present them cleanly across `AshtakavargaView` (4-tab hub) plus contextual micro-badges in `GocharView`, `DashaView`, `MuhurtaView`, `PatelAshtakavargaDeck`, and `AstroChatbot`.

## Phases & Milestones

- [x] **Phase 77.1: Core Predictive Ashtakavarga Engine (`src/engine/ashtakavargaPredictive.ts`)**
  - [x] Implement Kendra+Trikona (`1,4,5,7,9,10`) vs. Remaining Houses (`2,3,6,8,11,12`) SAV balance (`sum === 337`) and Lord Rama archetype verdict.
  - [x] Implement Bindu-Shunya (`0`-point) BAV vulnerability detector with natal occupancy, lordship, and active transit collision severity.
  - [x] Implement Lagna BAV separate Health & Personal Freedom analysis (Nehru status-vs-freedom cross-check) and safe 2-step 8th-vs-Lagna Resilience Cross-Check (`SAV H8 vs H1` verified by `Lagna BAV H8 vs H1`).
  - [x] Implement Peak-Bindu BAV Remedies generator (identifying `5–6+` bindu signs for weak planets with Lagna-association, mirror/self-anchor, and Sattvic Seva guidance).
  - [x] Implement 3-Pillar Dasha BAV evaluator (`Own Natal BAV >= 5`, `Owned Houses BAV`, `10th-from-Lord BAV >= 5`, with explicit dispositor proxy for Rahu/Ketu).
  - [x] Implement Marriage-Time Kakshya evaluator (`evaluateMarriageKakshya`) for Vivaha Lagna, Venus, and Moon with all 8 Dadwal marital dynamic profiles.

- [x] **Phase 77.2: Transit, Personal Muhurta & Live Kakshya Engine Integrations (`src/engine/gochar.ts`, `src/engine/muhurta.ts`, `src/engine/patelAshtakavarga.ts`, `src/engine/laypersonReportEngine.ts`)**
  - [x] Enrich `calculateGochar()` with per-planet SAV (`< 28` vs `>= 28`), own BAV (`0–8`), and live Kakshya (`#1–8`, lord, Prastaraka bindu) telemetry.
  - [x] Add `evaluatePersonalBavMuhurta()` (Transit Moon BAV `>= 5` + Activity Karaka BAV) and `scanPersonalBavMuhurtaDates()` (14-day personal BAV date scanner) in `src/engine/muhurta.ts`.
  - [x] Fix `evaluatePatelAshtakavarga(natalEphemeris, transitEphemeris?)` to compute live transit Kakshyas across all 7 classical planets instead of natal Moon only.
  - [x] Align `laypersonReportEngine.ts` SAV house threshold with the classical `28`-bindu benchmark.

- [x] **Phase 77.3: Primary UI Hub (`src/components/AshtakavargaView.tsx`)**
  - [x] Refactor into 4 accessible sub-tabs: (1) `SAV & BAV Matrix`, (2) `Predictive Diagnostics`, (3) `Dasha, Transit & Kakshya`, (4) `Directions & Plot Vastu`.
  - [x] Fix the `By Sign (Rashi)` / `By House (Bhava)` toggle, add the `337 Standard (Lagna 49 Separate)` info badge, and highlight `0 • Shunya` BAV cells.
  - [x] Build visual cards for Kendra+Trikona balance bar, Lagna BAV Health/Freedom + 8th-vs-Lagna cross-check, 0-Bindu Radar, Peak-Bindu Remedies, Active Dasha BAV Scorecard, Live Transit SAV/BAV/Kakshya table, and interactive Marriage Kakshya Analyzer.

- [x] **Phase 77.4: Contextual Micro-Badges Across Views (`GocharView.tsx`, `DashaView.tsx`, `MuhurtaView.tsx`, `PatelAshtakavargaDeck.tsx`)**
  - [x] Add compact `SAV • BAV • Kakshya` strip to each classical planet card in `GocharView.tsx`.
  - [x] Add compact 3-pillar BAV delivery strip (+ Nehru Lagna freedom chip when triggered) to active Mahadasha & Antardasha cards in `DashaView.tsx`.
  - [x] Add Personal Moon BAV `>= 5` Gate banner, 14-day quick-pick scanner, and per-event Karaka BAV badges in `MuhurtaView.tsx`.
  - [x] Pass live `transitEphemeris` and add a 7-planet selector to the 8 Kakshyas tab in `PatelAshtakavargaDeck.tsx`.

- [x] **Phase 77.5: Chatbot Telemetry, System Prompt & Instant Interceptors (`chatContext.ts`, `chatPrompt.ts`, `AstroChatbot.tsx`)**
  - [x] Add all 7 planets' BAV sign arrays to Section 8 and add Section 97 (BVB / R.C. Dadwal Predictive Ashtakavarga Telemetry) in `src/engine/chatContext.ts`.
  - [x] Add Rule `0AY` in `src/engine/chatPrompt.ts` with complete BVB Ashtakavarga protocols and safe non-fatalistic framing.
  - [x] Add instant chatbot interceptor in `src/components/AstroChatbot.tsx` for predictive Ashtakavarga, BAV Dasha, Personal BAV Muhurta, and Marriage Kakshya questions.

- [x] **Phase 77.6: Automated Tests, Type Safety, Build & UI Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 169 verifying all predictive Ashtakavarga formulas, invariants (`337`), 0-bindu detection, 2-step 8th-vs-Lagna cross-check, Dasha 3-pillar scoring, Personal BAV Muhurta, live 7-planet Kakshya, Marriage Kakshya, Live-Now targetDate clamp, and Section 97 dossier generation.
  - [x] Run `npx tsc --noEmit` (0 errors), `npm test` (168/169 passing; 10/10 Ashtakavarga/Gochar/Patel/Phase 77 passing; 1 unrelated pre-existing Phase 61 live-DB `knight` time drift), and `npm run build` (clean).
  - [x] Visually verify all 4 tabs of `AshtakavargaView`, `GocharView`, `DashaView`, `MuhurtaView`, and `PatelAshtakavargaDeck` on live server with 0 console/runtime errors.

---

# Phase 78: Manoj Kaushik's Ashtakavarga Secrets (4 Khandas, 7 SAV Pairings, Prastara Planetary Secrets, Rotated BAV Dasha, Sade Sati Moon BAV & Shodhya Pinda Mod-27 Nakshatra Triggers)

## Status: Complete & Verified (0 TS Errors, 11/11 Ashtakavarga/Gochar/Patel/Phase 77–78 Tests Passing, Production Build & Live Browser QA Verified)
- **Trigger Keywords**: `astrological-calculation`, `audit-code-review`, `ashtakavarga-secrets`, `four-khandas`, `bandhu-sevaka-poshaka-ghataka`, `sav-house-pairings`, `prastara-sun-immunity`, `moon-kakshya-mood-timeline`, `happiness-of-vs-from`, `mercury-prastara-remedy`, `rotated-bav-dasha`, `sade-sati-moon-bav`, `annual-jupiter-ashtakavarga`, `shodhya-pinda-mod27-nakshatra`
- **Single Source of Truth**: Implement all missing Manoj Kaushik (BVB Delhi Kendra) Ashtakavarga techniques in `src/engine/ashtakavargaSecrets.ts` and integrate cleanly across `AshtakavargaView`, `GocharView`, `PatelAshtakavargaDeck`, `DashaView`, and `AstroChatbot`.

## Phases & Milestones

- [x] **Phase 78.1: Core Ashtakavarga Secrets Engine (`src/engine/ashtakavargaSecrets.ts`)**
  - [x] Implement `evaluateFourKhandas(av)` computing Bandhu (`1,5,9`), Sevaka (`2,6,10`), Poshaka (`3,7,11`), and Ghataka (`4,8,12`) totals vs. `84.25` average (`sum === 337`).
  - [x] Implement `evaluatePrastaraSecrets(natalEphem, av, transitEphem)`: Sun `<4` immunity calendar, Moon `6+` mental harmony signs & 2.25-day 8-Kakshya mood-swing timeline, Mars (`occupied` vs `4th from Mars`) & Jupiter (`occupied` vs `5th from Jupiter`) *"Happiness OF vs. FROM"*, and Mercury H2 `6+` + Prastara contributor-trait cultivation remedy.
  - [x] Implement `evaluateHousePairComparisons(av)` for all 7 Kaushik SAV pairings (`1v7`, `1v8v4` with 4th-house neutralizer, `3v11`, `10v11`, `4v10`, `2v12`, `6v11`).
  - [x] Implement `evaluateRotatedBavDasha(planet, natalEphem, av)` rotating BAV to planet-as-Lagna, checking Kendra+Trikona `> 24` / `> 50%`, and detecting the Exalted/Vargottama-with-weak-BAV paradox.
  - [x] Implement `evaluateSadeSatiMoonBav(natalEphem, av, transitEphem)` scoring Moon's BAV across the 3 Sade Sati signs (`12th, 1st, 2nd` from Natal Moon).
  - [x] Implement `evaluateAnnualAshtakavargaGrowth(natalEphem, birthDate, targetDateOrAge, transitEphem, av)` pairing 1-house/year progression with SAV and live Jupiter transit SAV/BAV/Drishti.
  - [x] Implement `evaluateShodhyaPindaNakshatraTriggers(natalEphem, transitEphem, av)` computing `(Shodhya Pinda × Ekadhipatya Reduced House Bindus) mod 27` from Ashwini, trinal Nakshatras (`+9`, `+18`), and live Saturn/Jupiter slow-transit hits.

- [x] **Phase 78.2: Engine Wiring (`src/engine/gochar.ts`)**
  - [x] Attach `moonBavSadeSati` telemetry cleanly onto `SadeSatiAnalysis` in `calculateGochar()` (backward-compatible optional field).

- [x] **Phase 78.3: Ashtakavarga Hub UI Upgrades (`src/components/AshtakavargaView.tsx`)**
  - [x] Add `Kakshya Speed (Sat → Lagna)` vs. `Classical (Sun → Lagna)` row-order toggle + `3°45'` spans on the Tab 1 Prastara matrix.
  - [x] Add sleek 3-pill sub-switcher inside Tab 2 (`Core BVB (Dadwal)` | `4 Khandas & 7 SAV Pairings` | `Planetary Prastara Secrets`).
  - [x] Enhance Tab 3 Dasha cards & 7-planet table with Rotated BAV (`K+T > 24 / >50%`) + Exalted/Vargottama paradox badge, and add the Annual House + Jupiter SAV/BAV Growth strip.

- [x] **Phase 78.4: Contextual View Upgrades (`GocharView.tsx`, `PatelAshtakavargaDeck.tsx`, `DashaView.tsx`)**
  - [x] Add 3-Phase Moon BAV Sade Sati Scorecard inside the Sade Sati Dashboard in `GocharView.tsx`.
  - [x] Add Tab 4 (`🎯 Shodhya Pinda Nakshatra Triggers (Mod 27)`) in `PatelAshtakavargaDeck.tsx`.
  - [x] Add Annual House SAV + Jupiter Transit BAV/SAV overlay inside the `Annual House & Paka Lagna` tab in `DashaView.tsx`.

- [x] **Phase 78.5: Chatbot Context, System Prompt & Instant Interceptor (`chatContext.ts`, `chatPrompt.ts`, `AstroChatbot.tsx`)**
  - [x] Add Section 98 (Manoj Kaushik Ashtakavarga Secrets Telemetry) in `src/engine/chatContext.ts`.
  - [x] Add Rule `0AZ` in `src/engine/chatPrompt.ts`.
  - [x] Add instant chatbot interceptor in `src/components/AstroChatbot.tsx` for Khandas, 7 SAV pairings, Sun immunity, Mars/Jupiter OF vs FROM, Rotated BAV Dasha, Sade Sati Moon BAV, and Shodhya Pinda mod-27 triggers.

- [x] **Phase 78.6: Automated Tests, Build Gates & Live UI Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 170 verifying all Phase 78 formulas, invariants, edge cases (`mod 27 === 0 -> Revati`, `reducedBindu === 0`, Exalted/Vargottama paradox), and Section 98 dossier output.
  - [x] Verify `npx tsc --noEmit` (0 errors), 11/11 Ashtakavarga/Gochar/Patel/Phase 64/67/77/78 tests passing, `npm run build` (clean), and live browser QA across all 4 updated views with 0 console/page errors.

---

# Phase 79: V.P. Goel's Ashtakavarga on Divisional Charts (Vargas)

## Status: Complete & Verified (0 TS Errors, 11/11 Ashtakavarga/Shodashavarga/Phase 77–79 Tests Passing, Production Build & Live Browser QA Verified)
- **Trigger Keywords**: `astrological-calculation`, `audit-code-review`, `varga-ashtakavarga`, `vp-goel-divisional-bindus`, `d1-personal-baseline`, `varga-sav-bav-projection`, `d9-prarabdha-trajectory`, `d10-career-bav-filter`, `d1-aligned-varga-overlay`
- **Single Source of Truth**: Implement V.P. Goel's cross-Varga Ashtakavarga projection framework (Personal D1 SAV/BAV baselines, Methods 1–3 across D1–D60, D9 Prarabdha & D10 career direction, D60 birth-time sensitivity guard, D1-Aligned visual overlay) across engine, UI, Dasha, and Chatbot.

## Phases & Milestones

- [x] **Phase 79.1: Core Varga-Ashtakavarga Engine (`src/engine/vargaAshtakavarga.ts`)**
  - [x] Compute personal 7-planet D1 SAV Baseline and D1 BAV Baseline (strictly Sun → Saturn).
  - [x] Implement Method 1 (Varga SAV projection vs D1 SAV Baseline), Method 2 (Varga Own-BAV sum vs D1 BAV Baseline), and Method 3 (Individual Planet BAV vs exact BPHS mathematical average `totalBav / 12` Dasha filter).
  - [x] Attach D9 *Prarabdha* framing, D10 Career Direction signals, D60/D9 birth-time sensitivity from `calculateVargaSensitivities()`, D2 Hora caveat, and Rahu/Ketu Varga dispositor resolution.
- [x] **Phase 79.2: Ashtakavarga Hub Tab (`src/components/AshtakavargaView.tsx`)**
  - [x] Add `📊 Divisional Vargas (V.P. Goel)` tab with D1 Baseline strip, Priority Executive Trio (`D9`, `D10`, `D60`), interactive Varga deep-dive (Methods 1–3 + active MD/AD highlight), and Key Vargas Comparison Matrix.
- [x] **Phase 79.3: Shodashavarga D1-Aligned Overlay & Scorecard (`src/components/ShodashavargaView.tsx`)**
  - [x] Add `Varga Lagna` vs `D1-Aligned + SAV/BAV` toggle on `D2`–`D60` charts (North & South Indian) keeping D1 Ascendant in House 1 with SAV house badges & planet `[BAV]` chips.
  - [x] Add compact Goel Projection Scorecard in the right analysis column and polish North Indian Diamond SVG label spacing.
- [x] **Phase 79.4: Dasha Cross-Filter (`src/components/DashaView.tsx`)**
  - [x] Add compact V.P. Goel D9 (*Prarabdha*) & D10 (*Career*) BAV support strip on active Mahadasha & Antardasha cards.
- [x] **Phase 79.5: Chatbot Telemetry, System Prompt & Instant Interceptor (`chatContext.ts`, `chatPrompt.ts`, `AstroChatbot.tsx`)**
  - [x] Add Section 99 in `src/engine/chatContext.ts` (all/career/marriage/remedies intents), Rule `0BA` in `src/engine/chatPrompt.ts`, and instant regex interceptor `39C` in `src/components/AstroChatbot.tsx`.
- [x] **Phase 79.6: Verification, Tests & Live Browser QA (`tests/engine.test.mjs`)**
  - [x] Add Subtest 171 verifying all formulas, invariants (`D1 delta === 0`, Vargottama invariance, BPHS averages sum `= 337`), D60 sensitivity, D2 caveat, Rahu/Ketu dispositor fallback, and Section 99 output.
  - [x] Verify `npx tsc --noEmit`, 11/11 targeted tests, `npm run build`, and live browser visual QA across updated views with 0 console/page errors.

---

# Phase 80: V.P. Goel's Three Stages of Life & Classical Ideal House Bindus (Ashtakavarga)

## Status: Complete & Verified (0 TS Errors, 12/12 Ashtakavarga/Shodashavarga/Phase 77–80 Tests Passing & Production Build Clean)
- **Trigger Keywords**: `astrological-calculation`, `audit-code-review`, `three-stages-ashtakavarga`, `classical-ideal-house-bindus`, `vp-goel-life-stages`, `sav-337-conservation`, `ashtakavarga-vs-shadbala`
- **Single Source of Truth**: Implement V.P. Goel's Three Stages of Life (`H1–4` vs `100`, `H5–8` vs `102`, `H9–12` vs `135`, flat avg `112.3`) and Classical Ideal Points per House (`25, 22, 29, 24, 25, 34, 19, 24, 29, 36, 54, 16`; sum `= 337`) with If-More/If-Less guidance across engine, Ashtakavarga UI, Layperson Report, and Chatbot.

## Phases & Milestones

- [x] **Phase 80.1: Core Life-Stages & Classical Ideal Houses Engine (`src/engine/ashtakavargaLifeStages.ts`)**
  - [x] Define `CLASSICAL_IDEAL_HOUSE_BINDUS` (`25..16`, sums `100 + 102 + 135 = 337`) with polarity rules (`beneficial_higher` vs `trik_caution` for H8 & H12) and plain-English `ifMore`/`ifLess` guidance for all 12 houses.
  - [x] Implement `evaluateAshtakavargaLifeStages(av, ascendantSignIndex?, currentAge?)` computing the 3 Lagna house blocks (`H1–4`, `H5–8`, `H9–12`), reference-only sign-based blocks (`Pisces–Gemini`, `Cancer–Libra`, `Scorpio–Aquarius`), 337-bindu conservation arc, Ashtakavarga vs. Shadbala note, and 5 historical lecture benchmarks.
- [x] **Phase 80.2: Ashtakavarga Hub Tab 2 Sub-Pill 4 (`src/components/AshtakavargaView.tsx`)**
  - [x] Add `⏳ Three Stages & Ideal Houses (V.P. Goel)` sub-pill inside Tab 2 (`Predictive Diagnostics (BVB)`) with 3-Stage timeline cards (with If-More/If-Less), Conservation & Shadbala vs. Ashtakavarga strip, 12-House Classical Ideal matrix, and collapsible historical benchmarks + reference sign blocks.
- [x] **Phase 80.3: Layperson Report & Printable Blueprint (`laypersonReportEngine.ts`, `ComprehensiveReportView.tsx`)**
  - [x] Attach `threeStages` onto `report.ashtakavarga` and render a print-friendly 3-Stage summary strip inside Chapter 04 of `ComprehensiveReportView.tsx`.
- [x] **Phase 80.4: Chatbot Telemetry, System Prompt & Instant Interceptor (`chatContext.ts`, `chatPrompt.ts`, `AstroChatbot.tsx`)**
  - [x] Add Section 100 in `src/engine/chatContext.ts`, Rule `0BB` in `src/engine/chatPrompt.ts`, and instant regex Interceptor 39D in `src/components/AstroChatbot.tsx`.
- [x] **Phase 80.5: Automated Tests & Build Verification (`tests/engine.test.mjs`)**
  - [x] Add Subtest 172 verifying all sums (`100+102+135=337`), live conservation invariants, H8/H12 Trik polarity, Lata Mangeshkar & Ramakrishna synthetic tier checks, Layperson Report attachment, and Section 100 output.
  - [x] Verify `npx tsc --noEmit`, targeted tests, `npm run build`, and live preview refresh on port 3005.




