"use client";

import React, { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useAstroStore } from "../store/useAstroStore";
import { calculateBhavaBala, HouseBala } from "../engine/bhavabala";

function DeckLoadingSkeleton({ title }: { title: string }) {
  return (
    <div className="w-full min-h-[360px] rounded-3xl bg-slate-950/80 border border-slate-800/80 p-8 flex flex-col items-center justify-center gap-3 animate-pulse shadow-xl">
      <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-lg text-amber-400">
        📜
      </div>
      <div className="space-y-1 text-center">
        <h4 className="font-extrabold text-xs text-slate-200 uppercase tracking-wider">
          Loading {title}...
        </h4>
        <p className="text-[11px] text-slate-500 font-mono">
          Streaming classical computational treatise
        </p>
      </div>
      <div className="w-28 h-1 bg-slate-800 rounded-full overflow-hidden">
        <div className="w-full h-full bg-gradient-to-r from-amber-500 to-yellow-300 animate-indeterminate"></div>
      </div>
    </div>
  );
}

// Dynamically imported secondary classical decks (Code-split for sub-50ms instant loading)
const BhavaJudgementDeck = dynamic(() => import("./BhavaJudgementDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Raman 12 Bhavas Judgement" /> });
const BhriguNadiDeck = dynamic(() => import("./BhriguNadiDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Bhrigu Nadi & BSP" /> });
const KarmaRebirthDeck = dynamic(() => import("./KarmaRebirthDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Karma & Rebirth" /> });
const DoubleTransitDeck = dynamic(() => import("./DoubleTransitDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Double Transit & PAC-DARES" /> });
const MarriageTimingDeck = dynamic(() => import("./MarriageTimingDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Timing of Marriage" /> });
const KnRaoTechniquesDeck = dynamic(() => import("./KnRaoTechniquesDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="K.N. Rao Research Techniques" /> });
const EducationStreamDeck = dynamic(() => import("./EducationStreamDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Education & Career Streams" /> });
const DashaSystemsDeck = dynamic(() => import("./DashaSystemsDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Vimshottari & Conditional Dashas" /> });
const BphsCoreDeck = dynamic(() => import("./BphsCoreDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="BPHS Core Principles" /> });
const BphsKarmicShantiDeck = dynamic(() => import("./BphsKarmicShantiDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="BPHS Karmic Curses & Shantis" /> });
const BrihatJatakaDeck = dynamic(() => import("./BrihatJatakaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Brihat Jataka" /> });
const BrihatSamhitaDeck = dynamic(() => import("./BrihatSamhitaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Brihat Samhita" /> });
const DevaKeralamDeck = dynamic(() => import("./DevaKeralamDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Deva Keralam 150 Amshas" /> });
const SukaNadiDeck = dynamic(() => import("./SukaNadiDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Suka Nadi" /> });
const JaiminiSutrasDeck = dynamic(() => import("./JaiminiSutrasDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Jaimini Upadesha Sutras" /> });
const GayatriJyotishDeck = dynamic(() => import("./GayatriJyotishDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Gayatri Jyotish" /> });
const JatakaAlankaraDeck = dynamic(() => import("./JatakaAlankaraDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Jataka Alankara" /> });
const JatakNirnayDeck = dynamic(() => import("./JatakNirnayDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Dr. B.V. Raman Jatak Nirnay" /> });
const JatakaParijataDeck = dynamic(() => import("./JatakaParijataDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Jataka Parijata" /> });
const SaravaliDeck = dynamic(() => import("./SaravaliDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Saravali" /> });
const PhaladeepikaDeck = dynamic(() => import("./PhaladeepikaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Phaladeepika" /> });
const PrasnaMargaDeck = dynamic(() => import("./PrasnaMargaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Prasna Marga" /> });
const SamhitaSkandhaDeck = dynamic(() => import("./SamhitaSkandhaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Samhita Skandha" /> });
const SanketanidhiDeck = dynamic(() => import("./SanketanidhiDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Sanketanidhi" /> });
const SarvarthaChintamaniDeck = dynamic(() => import("./SarvarthaChintamaniDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Sarvartha Chintamani" /> });
const StriJatakaDeck = dynamic(() => import("./StriJatakaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Stri Jataka" /> });
const SatyaJatakaDeck = dynamic(() => import("./SatyaJatakaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Satya Jataka" /> });
const SugamJyotishDeck = dynamic(() => import("./SugamJyotishDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Sugam Everyday Remedies" /> });
const UttaraKalamritaDeck = dynamic(() => import("./UttaraKalamritaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Uttara Kalamrita" /> });
const VedicPredictionsDeck = dynamic(() => import("./VedicPredictionsDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Vedic Event Forecasting" /> });
const JatakaChandrikaDeck = dynamic(() => import("./JatakaChandrikaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Jataka Chandrika" /> });
const ChappannaPrasnaDeck = dynamic(() => import("./ChappannaPrasnaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Chappanna Prasna" /> });
const BhriguSamhitaDeck = dynamic(() => import("./BhriguSamhitaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Bhrigu Samhita" /> });
const BhavarthaRatnakaraDeck = dynamic(() => import("./BhavarthaRatnakaraDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Bhavartha Ratnakara" /> });
const CruxOfAstrologyDeck = dynamic(() => import("./CruxOfAstrologyDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Crux of Vedic Astrology" /> });
const CuspalInterlinksDeck = dynamic(() => import("./CuspalInterlinksDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Cuspal Interlinks (KCIL)" /> });
const NadiMasterDeck = dynamic(() => import("./NadiMasterDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Nadi Master Suite" /> });
const ShashtiamshaBcpDeck = dynamic(() => import("./ShashtiamshaBcpDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="D-60 Deities & BCP Wheel" /> });
const PatanjaliYogaDeck = dynamic(() => import("./PatanjaliYogaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Patanjali Yoga & Chakras" /> });
const KotaChakraDeck = dynamic(() => import("./KotaChakraDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Kota Chakra" /> });
const Raman300CombinationsDeck = dynamic(() => import("./Raman300CombinationsDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Raman 300 Yogas" /> });
const BenchmarkHoroscopesDeck = dynamic(() => import("./BenchmarkHoroscopesDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Benchmark Titan Horoscopes" /> });
const PrasnaTantraDeck = dynamic(() => import("./PrasnaTantraDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Prasna Tantra & Sahams" /> });
const PatelAshtakavargaDeck = dynamic(() => import("./PatelAshtakavargaDeck"), { ssr: false, loading: () => <DeckLoadingSkeleton title="Patel Ashtakavarga & Kakshyas" /> });

type DeckCategory = "all" | "foundations" | "nadi" | "classics" | "divisional" | "timing" | "prasna" | "research";

interface DeckModule {
  id: string;
  name: string;
  category: DeckCategory;
  icon: string;
}

const DECK_CATEGORIES: { id: DeckCategory; label: string; icon: string }[] = [
  { id: "all", label: "All Decks", icon: "🌐" },
  { id: "foundations", label: "Foundations & BPHS", icon: "🏛️" },
  { id: "nadi", label: "Nadi & Stellar", icon: "🌿" },
  { id: "classics", label: "Sanskrit Classics", icon: "📜" },
  { id: "divisional", label: "Divisional & Jaimini", icon: "📐" },
  { id: "timing", label: "Transits & Dashas", icon: "🏰" },
  { id: "prasna", label: "Prasna & Remedies", icon: "🔮" },
  { id: "research", label: "Titans & Research", icon: "👑" },
];

const DECK_MODULES: DeckModule[] = [
  // 1. Foundations & BPHS
  { id: "bars", name: "Potency Bars", category: "foundations", icon: "📊" },
  { id: "stacked", name: "Component Breakdown", category: "foundations", icon: "📑" },
  { id: "table", name: "Detailed Table", category: "foundations", icon: "📋" },
  { id: "judgement", name: "Raman 12 Bhavas Judgement", category: "foundations", icon: "🏛️" },
  { id: "bphs", name: "BPHS Core Principles", category: "foundations", icon: "📖" },
  { id: "bphskarmic", name: "BPHS Karmic Curses & Shantis (Ch. 83, 85-96)", category: "foundations", icon: "🔱" },
  { id: "jataka", name: "Brihat Jataka (Varahamihira)", category: "foundations", icon: "📜" },
  { id: "samhita", name: "Brihat Samhita (Varahamihira)", category: "foundations", icon: "🌟" },

  // 2. Nadi & Stellar
  { id: "bhrigu", name: "Bhrigu Nadi & BSP", category: "nadi", icon: "📜" },
  { id: "keralam", name: "Deva Keralam 150 Nadi Amshas", category: "nadi", icon: "🌿" },
  { id: "suka", name: "Suka Nadi (Shukacharya)", category: "nadi", icon: "🦜" },
  { id: "kcil", name: "Cuspal Interlinks (KCIL S.P. Khullar)", category: "nadi", icon: "📐" },
  { id: "nadimaster", name: "Nadi Master Suite (Meena, Tattvam, Padma)", category: "nadi", icon: "📜" },

  // 3. Sanskrit Classics
  { id: "alankara", name: "Jataka Alankara (1613 CE)", category: "classics", icon: "👑" },
  { id: "nirnay", name: "Dr. B.V. Raman Jatak Nirnay", category: "classics", icon: "🔍" },
  { id: "parijata", name: "Jataka Parijata (Vaidyanatha)", category: "classics", icon: "🪷" },
  { id: "saravali", name: "Saravali (Kalyana Varma)", category: "classics", icon: "📜" },
  { id: "phaladeepika", name: "Phaladeepika (Mantreswara)", category: "classics", icon: "✨" },
  { id: "chintamani", name: "Sarvartha Chintamani", category: "classics", icon: "💎" },
  { id: "sanketanidhi", name: "Sanketanidhi (9 Sanketas)", category: "classics", icon: "📜" },
  { id: "samhitaskandha", name: "Samhita Skandha (Mundane)", category: "classics", icon: "🌐" },
  { id: "strijataka", name: "Stri Jataka (Female Horoscopy)", category: "classics", icon: "🌸" },
  { id: "satyajataka", name: "Satya Jataka (Dhruva Nadi)", category: "classics", icon: "📜" },
  { id: "uttarakalamrita", name: "Uttara Kalamrita (Kalidasa)", category: "classics", icon: "🪶" },
  { id: "chandrika", name: "Jataka Chandrika (Laghu Parashari)", category: "classics", icon: "🌙" },
  { id: "ratnakara", name: "Bhavartha Ratnakara (Ramanujacharya)", category: "classics", icon: "📖" },
  { id: "raman300", name: "Raman 300 Yogas & Lal Kitab", category: "classics", icon: "🌟" },

  // 4. Divisional & Jaimini
  { id: "jaimini", name: "Jaimini Upadesha Sutras", category: "divisional", icon: "📐" },
  { id: "crux", name: "Crux of Vedic Astrology (Sanjay Rath)", category: "divisional", icon: "🌐" },
  { id: "shashtiamshabcp", name: "D-60 Deities & BCP Wheel", category: "divisional", icon: "💎" },

  // 5. Transits & Dashas
  { id: "dtp", name: "Double Transit & PAC-DARES", category: "timing", icon: "⚡" },
  { id: "dashas", name: "Vimshottari & Conditional Dashas", category: "timing", icon: "⏳" },
  { id: "predictions", name: "Vedic Event Forecasting", category: "timing", icon: "🎯" },
  { id: "kotachakra", name: "Kota Chakra & Transits", category: "timing", icon: "🏰" },
  { id: "patelashtakavarga", name: "Patel Ashtakavarga & Kakshyas", category: "timing", icon: "📐" },

  // 6. Prasna & Remedies
  { id: "prasnamarga", name: "Prasna Marga & Arudha", category: "prasna", icon: "🧭" },
  { id: "chappanna", name: "Chappanna Prasna (56 Questions)", category: "prasna", icon: "🔮" },
  { id: "prasnatantra", name: "Prasna Tantra & Sahams", category: "prasna", icon: "🔮" },
  { id: "patanjaliyoga", name: "Patanjali Yoga & Chakras", category: "prasna", icon: "🧘" },
  { id: "gayatri", name: "Gayatri Jyotish & 5 Koshas", category: "prasna", icon: "🕉️" },
  { id: "bhrigusamhita", name: "Bhrigu Samhita (Karmic Debts)", category: "prasna", icon: "📜" },
  { id: "sugam", name: "Sugam Everyday Remedies", category: "prasna", icon: "🌿" },

  // 7. Titans & Research
  { id: "benchmarks", name: "Benchmark Titan Horoscopes", category: "research", icon: "🏛️" },
  { id: "marriage", name: "Timing of Marriage (K.N. Rao)", category: "research", icon: "💍" },
  { id: "education", name: "Education & Career Streams", category: "research", icon: "📚" },
  { id: "karma", name: "Karma & Rebirth (K.N. Rao)", category: "research", icon: "☸️" },
  { id: "techniques", name: "K.N. Rao Research Techniques", category: "research", icon: "🔬" },
];

export default function BhavaBalaView() {
  const { ephemeris, searchTarget, clearSearchTarget } = useAstroStore();
  const [displayMode, setDisplayMode] = useState<"bars" | "stacked" | "table" | "judgement" | "bhrigu" | "karma" | "dtp" | "marriage" | "techniques" | "education" | "dashas" | "bphs" | "bphskarmic" | "jataka" | "samhita" | "keralam" | "suka" | "jaimini" | "gayatri" | "alankara" | "nirnay" | "parijata" | "saravali" | "phaladeepika" | "prasnamarga" | "samhitaskandha" | "sanketanidhi" | "chintamani" | "strijataka" | "satyajataka" | "sugam" | "uttarakalamrita" | "predictions" | "chandrika" | "chappanna" | "bhrigusamhita" | "ratnakara" | "crux" | "kcil" | "nadimaster" | "shashtiamshabcp" | "patanjaliyoga" | "kotachakra" | "raman300" | "benchmarks" | "prasnatantra" | "patelashtakavarga">("bars");

  React.useEffect(() => {
    if (searchTarget?.viewMode === "bhavabala" && searchTarget.tab) {
      setDisplayMode(searchTarget.tab as any);
      if (!searchTarget.subTab) {
        clearSearchTarget();
      }
    }
  }, [searchTarget, clearSearchTarget]);
  const [selectedCategory, setSelectedCategory] = useState<DeckCategory>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredModules = useMemo(() => {
    return DECK_MODULES.filter((m) => {
      const matchCat = selectedCategory === "all" || m.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.id.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const bhavaBalaResult = useMemo(() => {
    return calculateBhavaBala(ephemeris);
  }, [ephemeris]);

  const [activeHouseNum, setActiveHouseNum] = useState<number>(
    bhavaBalaResult.strongestHouse.houseNum
  );

  const activeHouse: HouseBala =
    bhavaBalaResult.houses[activeHouseNum] || bhavaBalaResult.strongestHouse;

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { icon: "🥇", label: "1st (Strongest)", color: "bg-amber-500 text-slate-950 font-black" };
    if (rank === 2) return { icon: "🥈", label: "2nd", color: "bg-slate-300 text-slate-950 font-black" };
    if (rank === 3) return { icon: "🥉", label: "3rd", color: "bg-amber-700 text-slate-100 font-bold" };
    return { icon: `#${rank}`, label: `${rank}th`, color: "bg-slate-800 text-slate-300" };
  };

  // Max Rupas for Bar Chart scaling
  const maxRupas = useMemo(() => {
    const maxVal = Math.max(...bhavaBalaResult.rankedHouses.map((h) => h.totalRupas));
    return Math.max(12, Math.ceil(maxVal + 1));
  }, [bhavaBalaResult]);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="glass-panel p-4 md:p-6 rounded-2xl border border-slate-800 shadow-2xl flex flex-wrap items-center justify-between gap-4 bg-slate-950/80">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              Classical Parashari Bhava Bala (भावबल — 12 House Strengths System)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Brihat Parashara Hora Shastra (BPHS Ch. 28) • House Lord, Directional, Aspectual, and Day/Night Potencies
          </p>
        </div>

        {/* Categorized Master Deck Selector & Search */}
        <div className="w-full flex flex-col gap-3 bg-slate-900/90 p-4 rounded-2xl border border-slate-800 text-xs">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
              {DECK_CATEGORIES.map((cat) => {
                const count = cat.id === "all" ? DECK_MODULES.length : DECK_MODULES.filter((m) => m.category === cat.id).length;
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSearchQuery("");
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap text-xs ${
                      isSelected
                        ? "bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20"
                        : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected ? "bg-slate-950/30 text-slate-950" : "bg-slate-800 text-slate-400"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 46 classical decks..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl px-3 py-1.5 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
              />
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs">🔍</span>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {filteredModules.map((mod) => {
              const isActive = displayMode === mod.id;
              return (
                <button
                  key={mod.id}
                  onClick={() => setDisplayMode(mod.id as any)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 text-xs whitespace-nowrap ${
                    isActive
                      ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black shadow-md shadow-amber-500/20 scale-[1.02]"
                      : "bg-slate-950/80 text-slate-300 hover:text-white border border-slate-800/80 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <span>{mod.icon}</span>
                  <span>{mod.name}</span>
                </button>
              );
            })}
            {filteredModules.length === 0 && (
              <div className="text-xs text-slate-500 py-2 italic">
                No classical decks matching "{searchQuery}"
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Raman 12 Bhavas Judgement Deck View */}
      {displayMode === "judgement" && (
        <BhavaJudgementDeck />
      )}

      {/* Bhrigu Nandi Nadi & BSP Suite View */}
      {displayMode === "bhrigu" && (
        <BhriguNadiDeck />
      )}

      {/* K.N. Rao Karma, Rebirth & Purva Punya View */}
      {displayMode === "karma" && (
        <KarmaRebirthDeck />
      )}

      {/* K.N. Rao Double Transit (DTP) & PAC-DARES View */}
      {displayMode === "dtp" && (
        <DoubleTransitDeck />
      )}

      {/* K.N. Rao Timing of Marriage (Vivaha Kala) View */}
      {displayMode === "marriage" && (
        <MarriageTimingDeck />
      )}

      {/* K.N. Rao Advanced Predictive Techniques View */}
      {displayMode === "techniques" && (
        <KnRaoTechniquesDeck />
      )}

      {/* K.N. Rao & Naval Singh Planets & Education View */}
      {displayMode === "education" && (
        <EducationStreamDeck />
      )}

      {/* Parashari Multi-Dasha & Yogini Dasha View */}
      {displayMode === "dashas" && (
        <DashaSystemsDeck />
      )}

      {/* Primordial BPHS Classical Core View */}
      {displayMode === "bphs" && (
        <BphsCoreDeck />
      )}

      {/* BPHS Karmic Curses & Arishta Janma Shantis View */}
      {displayMode === "bphskarmic" && (
        <BphsKarmicShantiDeck />
      )}

      {/* Acharya Varahamihira Brihat Jataka View */}
      {displayMode === "jataka" && (
        <BrihatJatakaDeck />
      )}

      {/* Acharya Varahamihira Brihat Samhita View */}
      {displayMode === "samhita" && (
        <BrihatSamhitaDeck />
      )}

      {/* Deva Keralam / Chandra Kala Nadi View */}
      {displayMode === "keralam" && (
        <DevaKeralamDeck />
      )}

      {/* Doctrines of Suka Nadi View */}
      {displayMode === "suka" && (
        <SukaNadiDeck />
      )}

      {/* Maharshi Jaimini Upadesha Sutras View */}
      {displayMode === "jaimini" && (
        <JaiminiSutrasDeck />
      )}

      {/* Gayatri Jyotish View */}
      {displayMode === "gayatri" && (
        <GayatriJyotishDeck />
      )}

      {/* Jataka Alankara View */}
      {displayMode === "alankara" && (
        <JatakaAlankaraDeck />
      )}

      {/* Jatak Nirnay View */}
      {displayMode === "nirnay" && (
        <JatakNirnayDeck />
      )}

      {/* Jataka Parijata View */}
      {displayMode === "parijata" && (
        <JatakaParijataDeck />
      )}

      {/* Saravali View */}
      {displayMode === "saravali" && (
        <SaravaliDeck />
      )}

      {/* Phaladeepika View */}
      {displayMode === "phaladeepika" && (
        <PhaladeepikaDeck />
      )}

      {/* Prasna Marga View */}
      {displayMode === "prasnamarga" && (
        <PrasnaMargaDeck />
      )}

      {/* Samhita Skandha View */}
      {displayMode === "samhitaskandha" && (
        <SamhitaSkandhaDeck />
      )}

      {/* Sanketanidhi View */}
      {displayMode === "sanketanidhi" && (
        <SanketanidhiDeck />
      )}

      {/* Sarvartha Chintamani View */}
      {displayMode === "chintamani" && (
        <SarvarthaChintamaniDeck />
      )}

      {/* Stri Jataka View */}
      {displayMode === "strijataka" && (
        <StriJatakaDeck />
      )}

      {/* Satya Jataka View */}
      {displayMode === "satyajataka" && (
        <SatyaJatakaDeck />
      )}

      {/* Sugam Jyotish View */}
      {displayMode === "sugam" && (
        <SugamJyotishDeck />
      )}

      {/* Uttara Kalamrita View */}
      {displayMode === "uttarakalamrita" && (
        <UttaraKalamritaDeck />
      )}

      {/* Vedic Predictions View */}
      {displayMode === "predictions" && (
        <VedicPredictionsDeck />
      )}

      {/* Jataka Chandrika View */}
      {displayMode === "chandrika" && (
        <JatakaChandrikaDeck />
      )}

      {/* Chappanna Prasna View */}
      {displayMode === "chappanna" && (
        <ChappannaPrasnaDeck />
      )}

      {/* Bhrigu Samhita View */}
      {displayMode === "bhrigusamhita" && (
        <BhriguSamhitaDeck />
      )}

      {/* Bhavartha Ratnakara View */}
      {displayMode === "ratnakara" && (
        <BhavarthaRatnakaraDeck />
      )}

      {/* Crux of Vedic Astrology View */}
      {displayMode === "crux" && (
        <CruxOfAstrologyDeck />
      )}

      {/* KCIL Cuspal Interlinks View */}
      {displayMode === "kcil" && (
        <CuspalInterlinksDeck />
      )}

      {/* Nadi Master Suite View */}
      {displayMode === "nadimaster" && (
        <NadiMasterDeck />
      )}

      {/* D-60 Shashtiamsha & BCP View */}
      {displayMode === "shashtiamshabcp" && (
        <ShashtiamshaBcpDeck />
      )}

      {/* Patanjali Yoga & Chakras View */}
      {displayMode === "patanjaliyoga" && (
        <PatanjaliYogaDeck />
      )}

      {/* Kota Chakra & Transits View */}
      {displayMode === "kotachakra" && (
        <KotaChakraDeck />
      )}

      {/* Raman 300 Yogas & Lal Kitab View */}
      {displayMode === "raman300" && (
        <Raman300CombinationsDeck />
      )}

      {/* Benchmark Horoscopes & Archetypes View */}
      {displayMode === "benchmarks" && (
        <BenchmarkHoroscopesDeck />
      )}

      {/* Prasna Tantra & Sahams View */}
      {displayMode === "prasnatantra" && (
        <PrasnaTantraDeck />
      )}

      {/* Patel Ashtakavarga & Kakshyas View */}
      {displayMode === "patelashtakavarga" && (
        <PatelAshtakavargaDeck />
      )}

      {/* Hero House Leaderboard (1st to 12th Rank Cards) */}
      {displayMode !== "judgement" && displayMode !== "bhrigu" && displayMode !== "karma" && displayMode !== "dtp" && displayMode !== "marriage" && displayMode !== "techniques" && displayMode !== "education" && displayMode !== "dashas" && displayMode !== "bphs" && displayMode !== "jataka" && displayMode !== "samhita" && displayMode !== "keralam" && displayMode !== "suka" && displayMode !== "jaimini" && displayMode !== "gayatri" && displayMode !== "alankara" && displayMode !== "nirnay" && displayMode !== "parijata" && displayMode !== "saravali" && displayMode !== "phaladeepika" && displayMode !== "prasnamarga" && displayMode !== "samhitaskandha" && displayMode !== "sanketanidhi" && displayMode !== "chintamani" && displayMode !== "strijataka" && displayMode !== "satyajataka" && displayMode !== "sugam" && displayMode !== "uttarakalamrita" && displayMode !== "predictions" && displayMode !== "chandrika" && displayMode !== "chappanna" && displayMode !== "bhrigusamhita" && displayMode !== "ratnakara" && displayMode !== "crux" && displayMode !== "kcil" && displayMode !== "nadimaster" && displayMode !== "shashtiamshabcp" && displayMode !== "patanjaliyoga" && displayMode !== "kotachakra" && displayMode !== "raman300" && displayMode !== "benchmarks" && displayMode !== "prasnatantra" && displayMode !== "patelashtakavarga" && (
        <>
        <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-xs text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <span>🏆</span>
            <span>12 House Potency Hierarchy (भाव क्रम Ranking)</span>
          </h3>
          <span className="text-[10px] text-slate-500 font-mono">
            Click any house to highlight on bar chart and view mathematical sub-factors
          </span>
        </div>

        <div className="flex sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 overflow-x-auto snap-scroll-x no-scrollbar gap-2.5 pb-1.5">
          {bhavaBalaResult.rankedHouses.map((h) => {
            const isSelected = activeHouseNum === h.houseNum;
            const rankBadge = getRankBadge(h.rank);
            const isStrong = h.isBalavan;

            return (
              <button
                key={h.houseNum}
                onClick={() => setActiveHouseNum(h.houseNum)}
                className={`snap-item min-w-[130px] sm:min-w-0 glass-panel p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                  isSelected
                    ? "bg-slate-900/90 border-amber-400 shadow-lg shadow-amber-500/20 scale-105"
                    : "bg-slate-950/70 hover:bg-slate-900/60 border-slate-800"
                }`}
              >
                {/* Header: Rank + House Number */}
                <div className="flex items-center justify-between w-full">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] ${rankBadge.color}`}>
                    {rankBadge.icon}
                  </span>
                  <span className="font-mono text-xs font-black text-amber-400">
                    House {h.houseNum}
                  </span>
                </div>

                {/* House Title & Cusp Sign */}
                <div>
                  <span className="font-extrabold text-xs text-slate-100 block truncate">
                    {h.sanskritName.split(" ")[0]}
                  </span>
                  <span className="text-[10px] text-slate-400 block truncate">
                    {h.rashi.symbol} {h.rashi.englishName} ({h.lordName})
                  </span>
                </div>

                {/* Rupas vs Required */}
                <div className="space-y-1 pt-1 border-t border-slate-800/80">
                  <div className="flex justify-between text-[10.5px] font-mono font-bold">
                    <span className={isStrong ? "text-emerald-400" : "text-rose-400"}>
                      {h.totalRupas.toFixed(2)} R
                    </span>
                    <span className="text-slate-500 font-normal">/ {h.requiredRupas.toFixed(1)} R</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        h.strengthRatio >= 1.4
                          ? "bg-gradient-to-r from-emerald-400 to-amber-300"
                          : h.isBalavan
                          ? "bg-emerald-500"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${Math.min(100, h.percentageEfficiency)}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center pt-0.5">
                    <span className="text-[9px] font-bold font-mono text-amber-300">
                      {h.percentageEfficiency}%
                    </span>
                    <span
                      className={`text-[8px] font-black uppercase px-1 rounded ${
                        isStrong ? "bg-emerald-950 text-emerald-400" : "bg-rose-950 text-rose-400"
                      }`}
                    >
                      {isStrong ? "BALAVAN" : "WEAK"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Visual Bar Graph or Matrix Table (7 cols) + Selected House Deep Dive (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Bar Graph / Table View (7 cols) */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h4 className="font-extrabold text-xs text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <span>{displayMode === "table" ? "📋" : "📊"}</span>
              <span>
                {displayMode === "bars"
                  ? "Bhava Potency vs Required Kendra/Panapara/Apoklima Threshold (Bar Graph)"
                  : displayMode === "stacked"
                  ? "Stacked 4-Bala Composition Chart (All 12 Houses)"
                  : "Master Bhava Bala Matrix (Values in Rupas)"}
              </span>
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">1 Rupa = 60 Virupas</span>
          </div>

          {/* BAR GRAPH VIEW 1: Direct Comparative Bars for all 12 Houses */}
          {displayMode === "bars" && (
            <div className="space-y-4 pt-2">
              {/* Legend */}
              <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 px-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-500 inline-block"></span>
                    <span>Balavan (Meets Required)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-rose-500 inline-block"></span>
                    <span>Deficient (Below Required)</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                  <span className="w-3 h-0.5 bg-amber-400 inline-block border-t border-dashed border-amber-400"></span>
                  <span>Required Threshold</span>
                </div>
              </div>

              {/* Bar Chart Canvas for 12 Houses */}
              <div className="h-64 flex items-end justify-between gap-1.5 sm:gap-2 px-2 pt-6 pb-2 bg-slate-900/60 rounded-xl border border-slate-800 relative">
                {/* Horizontal Grid lines */}
                {[0.25, 0.5, 0.75, 1.0].map((fraction) => {
                  const rVal = (maxRupas * fraction).toFixed(1);
                  return (
                    <div
                      key={fraction}
                      className="absolute left-0 right-0 border-b border-slate-800/60 flex items-center justify-end pr-2 text-[9px] font-mono text-slate-600 pointer-events-none"
                      style={{ bottom: `${fraction * 82}%` }}
                    >
                      <span>{rVal} R</span>
                    </div>
                  );
                })}

                {/* Display 12 houses in chronological H1..H12 order */}
                {Array.from({ length: 12 }, (_, i) => i + 1).map((hNum) => {
                  const h = bhavaBalaResult.houses[hNum];
                  const isSelected = activeHouseNum === h.houseNum;
                  const barHeightPercent = Math.min(100, (h.totalRupas / maxRupas) * 100);
                  const reqHeightPercent = Math.min(100, (h.requiredRupas / maxRupas) * 100);

                  return (
                    <button
                      key={h.houseNum}
                      onClick={() => setActiveHouseNum(h.houseNum)}
                      className={`flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer focus:outline-none ${
                        isSelected ? "scale-105" : "opacity-85 hover:opacity-100"
                      }`}
                    >
                      {/* Floating Rupa value */}
                      <span className="text-[9px] font-mono font-extrabold text-slate-200 mb-1 truncate">
                        {h.totalRupas.toFixed(1)}
                      </span>

                      {/* Bar Container */}
                      <div className="w-full max-w-[28px] h-[82%] flex items-end relative bg-slate-800/40 rounded-t-lg">
                        {/* Required Threshold Line Marker */}
                        <div
                          className="absolute left-0 right-0 border-t-2 border-dashed border-amber-400 z-10 pointer-events-none"
                          style={{ bottom: `${reqHeightPercent}%` }}
                          title={`Required: ${h.requiredRupas} Rupas`}
                        ></div>

                        {/* Actual Value Bar */}
                        <div
                          className={`w-full rounded-t-lg transition-all duration-300 ${
                            isSelected
                              ? "ring-2 ring-white shadow-lg shadow-amber-500/30"
                              : ""
                          } ${
                            h.isBalavan
                              ? "bg-gradient-to-t from-emerald-600 to-teal-400"
                              : "bg-gradient-to-t from-rose-600 to-amber-500"
                          }`}
                          style={{ height: `${barHeightPercent}%` }}
                        ></div>
                      </div>

                      {/* X-Axis Label: H1..H12 */}
                      <div className="mt-2 text-center">
                        <span className="font-extrabold text-[10px] text-amber-400 block leading-none">
                          H{h.houseNum}
                        </span>
                        <span className="text-[8px] text-slate-400 block mt-0.5 truncate">
                          {h.rashi.symbol}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* BAR GRAPH VIEW 2: Stacked 4-Bala Composition Chart */}
          {displayMode === "stacked" && (
            <div className="space-y-4 pt-2">
              {/* Stacked Legend */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px] font-medium text-slate-300 p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-400"></span>
                  <span>Lord (Bhavaadhipati)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-sky-500"></span>
                  <span>Directional (Dig)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-purple-500"></span>
                  <span>Aspectual (Drishti)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-500"></span>
                  <span>Day/Night Rising</span>
                </div>
              </div>

              {/* Stacked Bars Canvas */}
              <div className="h-64 flex items-end justify-between gap-1.5 sm:gap-2 px-2 pt-6 pb-2 bg-slate-900/60 rounded-xl border border-slate-800 relative">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((hNum) => {
                  const h = bhavaBalaResult.houses[hNum];
                  const isSelected = activeHouseNum === h.houseNum;
                  const lordR = h.bhavaadhipatiBala / 60;
                  const digR = h.bhavaDigBala / 60;
                  const drishtiR = Math.max(0, h.bhavaDrishtiBala / 60);
                  const dinaRatriR = h.bhavaDinaRatriBala / 60;

                  return (
                    <button
                      key={h.houseNum}
                      onClick={() => setActiveHouseNum(h.houseNum)}
                      className={`flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer focus:outline-none ${
                        isSelected ? "scale-105" : "opacity-85 hover:opacity-100"
                      }`}
                    >
                      <span className="text-[9px] font-mono font-extrabold text-amber-300 mb-1 truncate">
                        {h.totalRupas.toFixed(1)}
                      </span>

                      {/* Stacked Bar */}
                      <div
                        className={`w-full max-w-[28px] h-[82%] flex flex-col justify-end rounded-t-lg overflow-hidden ${
                          isSelected ? "ring-2 ring-white shadow-lg shadow-amber-500/30" : ""
                        }`}
                      >
                        <div
                          style={{ height: `${(dinaRatriR / maxRupas) * 100}%` }}
                          className="bg-emerald-500 w-full"
                          title={`Day/Night: ${dinaRatriR.toFixed(2)} R`}
                        ></div>
                        <div
                          style={{ height: `${(drishtiR / maxRupas) * 100}%` }}
                          className="bg-purple-500 w-full"
                          title={`Drishti: ${drishtiR.toFixed(2)} R`}
                        ></div>
                        <div
                          style={{ height: `${(digR / maxRupas) * 100}%` }}
                          className="bg-sky-500 w-full"
                          title={`Dig: ${digR.toFixed(2)} R`}
                        ></div>
                        <div
                          style={{ height: `${(lordR / maxRupas) * 100}%` }}
                          className="bg-amber-400 w-full rounded-t-sm"
                          title={`Lord: ${lordR.toFixed(2)} R`}
                        ></div>
                      </div>

                      <div className="mt-2 text-center">
                        <span className="font-extrabold text-[10px] text-amber-400 block leading-none">
                          H{h.houseNum}
                        </span>
                        <span className="text-[8px] text-slate-400 block mt-0.5 truncate">
                          {h.rashi.symbol}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* BAR GRAPH VIEW 3: Detailed Matrix Table */}
          {displayMode === "table" && (
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/80">
                    <th className="p-2.5 font-bold sticky left-0 bg-slate-900/95 z-10">Bhava</th>
                    <th className="p-2.5">Sign & Lord</th>
                    <th className="p-2.5 text-center">Lord (R)</th>
                    <th className="p-2.5 text-center">Dig</th>
                    <th className="p-2.5 text-center">Drishti</th>
                    <th className="p-2.5 text-center">Day/Nt</th>
                    <th className="p-2.5 text-right font-bold text-amber-300">Total (R)</th>
                    <th className="p-2.5 text-right">Req.</th>
                    <th className="p-2.5 text-right">Ratio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {bhavaBalaResult.rankedHouses.map((h) => {
                    const isSelected = activeHouseNum === h.houseNum;
                    return (
                      <tr
                        key={h.houseNum}
                        onClick={() => setActiveHouseNum(h.houseNum)}
                        className={`hover:bg-slate-900/60 cursor-pointer transition-colors ${
                          isSelected ? "bg-amber-500/15 font-bold" : ""
                        }`}
                      >
                        <td className="p-2.5 font-bold text-slate-200 sticky left-0 bg-slate-950/95 z-10 border-r border-slate-800/80">
                          <span className="text-amber-400 mr-1">H{h.houseNum}</span>
                          <span className="text-slate-300 font-normal">{h.sanskritName.split(" ")[0]}</span>
                        </td>
                        <td className="p-2.5 text-slate-400">
                          {h.rashi.symbol} {h.rashi.englishName.substring(0, 3)} ({h.lordName.substring(0, 2)})
                        </td>
                        <td className="p-2.5 text-center text-slate-300">
                          {(h.bhavaadhipatiBala / 60).toFixed(2)}
                        </td>
                        <td className="p-2.5 text-center text-slate-300">
                          {(h.bhavaDigBala / 60).toFixed(2)}
                        </td>
                        <td className="p-2.5 text-center text-slate-300">
                          {h.bhavaDrishtiBala >= 0
                            ? `+${(h.bhavaDrishtiBala / 60).toFixed(2)}`
                            : (h.bhavaDrishtiBala / 60).toFixed(2)}
                        </td>
                        <td className="p-2.5 text-center text-slate-300">
                          {(h.bhavaDinaRatriBala / 60).toFixed(2)}
                        </td>
                        <td className="p-2.5 text-right font-extrabold text-amber-300">
                          {h.totalRupas.toFixed(2)}
                        </td>
                        <td className="p-2.5 text-right text-slate-400">
                          {h.requiredRupas.toFixed(1)}
                        </td>
                        <td className="p-2.5 text-right font-bold">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              h.isBalavan
                                ? "bg-emerald-950 text-emerald-300 border border-emerald-500/50"
                                : "bg-rose-950 text-rose-300 border border-rose-500/50"
                            }`}
                          >
                            {h.strengthRatio.toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Selected House Deep Dive Breakdown (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl text-amber-400 font-bold">H{activeHouse.houseNum}</span>
                  <h3 className="font-extrabold text-base text-slate-100">
                    {activeHouse.name}
                  </h3>
                </div>
                <span className="text-[10px] font-bold text-amber-400 font-mono block mt-0.5">
                  {activeHouse.sanskritName} • Rank #{activeHouse.rank} of 12 Houses
                </span>
              </div>

              <div className="text-right font-mono">
                <span className="text-base font-black text-amber-300 block">{activeHouse.totalRupas.toFixed(2)} R</span>
                <span className="text-[9px] text-slate-400 font-bold">{activeHouse.totalVirupas.toFixed(1)} Virupas</span>
              </div>
            </div>

            {/* Life Significations Card */}
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[9px] font-extrabold text-amber-400 uppercase tracking-wider block">
                📜 Life Department & Portfolios:
              </span>
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {activeHouse.significations}
              </p>
            </div>

            {/* Sub-factor Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-extrabold text-slate-200 block">1. Bhavaadhipati Bala (House Lord)</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Lord {activeHouse.lordName} ({activeHouse.rashi.englishName} Sign Lord)
                  </span>
                </div>
                <span className="font-mono font-bold text-amber-300">
                  {activeHouse.bhavaadhipatiBala.toFixed(1)} V ({(activeHouse.bhavaadhipatiBala / 60).toFixed(2)} R)
                </span>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-extrabold text-slate-200 block">2. Bhava Dig Bala (Directional)</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Sign biological orientation on house cusp
                  </span>
                </div>
                <span className="font-mono font-bold text-amber-300">
                  {activeHouse.bhavaDigBala.toFixed(1)} V ({(activeHouse.bhavaDigBala / 60).toFixed(2)} R)
                </span>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-extrabold text-slate-200 block">3. Bhava Drishti Bala (Aspects)</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Net Vedic Drishti aspects received on house
                  </span>
                </div>
                <span className="font-mono font-bold text-amber-300">
                  {activeHouse.bhavaDrishtiBala >= 0 ? `+${activeHouse.bhavaDrishtiBala}` : activeHouse.bhavaDrishtiBala} V ({(activeHouse.bhavaDrishtiBala / 60).toFixed(2)} R)
                </span>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-extrabold text-slate-200 block">4. Bhava Dina-Ratri Bala</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Shirshodaya/Prishtodaya diurnal rising
                  </span>
                </div>
                <span className="font-mono font-bold text-amber-300">
                  {activeHouse.bhavaDinaRatriBala.toFixed(1)} V ({(activeHouse.bhavaDinaRatriBala / 60).toFixed(2)} R)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}