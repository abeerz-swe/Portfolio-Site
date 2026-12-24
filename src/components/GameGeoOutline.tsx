import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  RotateCcw,
  HelpCircle,
  CheckCircle2,
  XCircle,
  MapPin,
  Eye,
  Search
} from 'lucide-react';
import {
  CountryRecord,
  EMBEDDED_COUNTRIES,
  fetchAllCountries,
  fetchHighResCountrySilhouette,
  HighResCountrySvg,
  calculateGeoFeedback,
  matchesCountrySearch,
  GeoFeedback
} from '../data/countriesData';
import { sound } from '../utils/sound';

interface SilhouetteGuess {
  country: CountryRecord;
  feedback: GeoFeedback;
}

interface GeoStats {
  played: number;
  solved: number;
  currentStreak: number;
  bestStreak: number;
}

const VALID_SILHOUETTE_POOL = EMBEDDED_COUNTRIES.filter(
  (c) => c.population > 300000 && c.cca2 !== 'ps'
);

export const GameGeoOutline: React.FC = () => {
  const [allCountries, setAllCountries] = useState<CountryRecord[]>(EMBEDDED_COUNTRIES);
  const [silhouettePool] = useState<CountryRecord[]>(VALID_SILHOUETTE_POOL);
  const [targetCountry, setTargetCountry] = useState<CountryRecord>(
    () => VALID_SILHOUETTE_POOL[Math.floor(Math.random() * VALID_SILHOUETTE_POOL.length)]
  );
  const [highResSvg, setHighResSvg] = useState<HighResCountrySvg | null>(null);
  const [isLoadingGeo, setIsLoadingGeo] = useState<boolean>(true);

  const [guesses, setGuesses] = useState<SilhouetteGuess[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState<number>(0);
  const [gameState, setGameState] = useState<'PLAYING' | 'WON' | 'LOST'>('PLAYING');
  const [showRegionHint, setShowRegionHint] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);

  const [stats, setStats] = useState<GeoStats>(() => {
    try {
      const saved = localStorage.getItem('az_geo_outline_stats');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { played: 0, solved: 0, currentStreak: 0, bestStreak: 0 };
  });

  // Load full REST Countries index in the background so every sovereign nation & territory is searchable
  useEffect(() => {
    let active = true;
    fetchAllCountries()
      .then((list) => {
        if (active && list.length > 0) {
          setAllCountries(list);
        }
      })
      .catch(() => {
        // Fallback to EMBEDDED_COUNTRIES
      });
    return () => {
      active = false;
    };
  }, []);

  // Immediately fetch the high-resolution 1024x1024 Mercator cartographic vector SVG for targetCountry
  useEffect(() => {
    if (!targetCountry) return;
    let active = true;
    setIsLoadingGeo(true);
    fetchHighResCountrySilhouette(targetCountry).then((svgData) => {
      if (!active) return;
      if (svgData) {
        setHighResSvg(svgData);
        setIsLoadingGeo(false);
      } else {
        const fallbackPool = silhouettePool.filter((c) => c.cca2 !== targetCountry.cca2);
        if (fallbackPool.length > 0) {
          setTargetCountry(fallbackPool[Math.floor(Math.random() * fallbackPool.length)]);
        } else {
          setIsLoadingGeo(false);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [targetCountry, silhouettePool]);

  const saveStats = (next: GeoStats) => {
    setStats(next);
    try {
      localStorage.setItem('az_geo_outline_stats', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const nextCountryRound = useCallback(() => {
    sound.playTap();
    if (silhouettePool.length === 0) return;
    const candidates = targetCountry
      ? silhouettePool.filter((c) => c.cca2 !== targetCountry.cca2)
      : silhouettePool;
    const pool = candidates.length > 0 ? candidates : silhouettePool;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setTargetCountry(next);
    setGuesses([]);
    setSearchQuery('');
    setActiveSuggestionIdx(0);
    setGameState('PLAYING');
    setShowRegionHint(false);
  }, [silhouettePool, targetCountry]);

  const guessedCodes = useMemo(() => new Set(guesses.map((g) => g.country.cca2)), [guesses]);

  const autocompleteMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allCountries
      .filter((c) => !guessedCodes.has(c.cca2) && matchesCountrySearch(c, q))
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        return a.name.localeCompare(b.name);
      });
  }, [allCountries, guessedCodes, searchQuery]);

  const handleSelectCountry = (chosen: CountryRecord) => {
    if (!targetCountry || gameState !== 'PLAYING' || guessedCodes.has(chosen.cca2)) return;

    const feedback =
      chosen.cca2 === targetCountry.cca2
        ? {
            distanceKm: 0,
            bearingDegrees: 0,
            directionArrow: '🎯',
            directionCode: 'EXACT',
            proximityPercent: 100
          }
        : calculateGeoFeedback(
            { lat: chosen.lat, lng: chosen.lng },
            { lat: targetCountry.lat, lng: targetCountry.lng }
          );

    const nextGuesses = [...guesses, { country: chosen, feedback }];
    setGuesses(nextGuesses);
    setSearchQuery('');
    setActiveSuggestionIdx(0);

    if (chosen.cca2 === targetCountry.cca2) {
      sound.playSuccess();
      setGameState('WON');
      const nextStreak = stats.currentStreak + 1;
      saveStats({
        played: stats.played + 1,
        solved: stats.solved + 1,
        currentStreak: nextStreak,
        bestStreak: Math.max(stats.bestStreak, nextStreak)
      });
    } else if (nextGuesses.length >= 6) {
      sound.playError();
      setGameState('LOST');
      saveStats({
        ...stats,
        played: stats.played + 1,
        currentStreak: 0
      });
    } else {
      sound.playStep();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (autocompleteMatches.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev + 1) % autocompleteMatches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) =>
        prev - 1 < 0 ? autocompleteMatches.length - 1 : prev - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = autocompleteMatches[activeSuggestionIdx] || autocompleteMatches[0];
      if (chosen) {
        handleSelectCountry(chosen);
      }
    }
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Top HUD */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="text-[11px] sm:text-xs text-slate-400">
            03 · GeoOutline · High-Resolution 1024×1024 Mercator Cartographic Vector Silhouettes
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
            6-Guess Country Silhouette & Great-Circle Bearing Puzzle
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
          <div className="grid grid-cols-3 sm:flex sm:items-center gap-2 sm:gap-5 text-[11px] sm:text-xs font-mono-tabular text-slate-300 bg-slate-900/60 sm:bg-transparent p-2.5 sm:p-0 rounded-lg border border-white/5 sm:border-0 text-center sm:text-left">
            <div>
              <span className="block sm:inline text-slate-500">SOLVED </span>
              <span className="text-white font-semibold">
                {stats.solved}/{stats.played}
              </span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-slate-700">·</span>
            <div>
              <span className="block sm:inline text-slate-500">STREAK </span>
              <span className="text-emerald-400 font-semibold">{stats.currentStreak}</span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-slate-700">·</span>
            <div>
              <span className="block sm:inline text-slate-500">BEST </span>
              <span className="text-amber-400 font-semibold">{stats.bestStreak}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowRegionHint(true)}
              disabled={showRegionHint || gameState !== 'PLAYING' || !targetCountry}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700 disabled:opacity-40 rounded-lg border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {showRegionHint && targetCountry
                  ? `Region: ${targetCountry.region}`
                  : 'Region Hint'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowRules((prev) => !prev)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700 rounded-lg border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Rules</span>
            </button>
            <button
              type="button"
              onClick={nextCountryRound}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Next Country</span>
            </button>
          </div>
        </div>
      </div>

      {showRules && (
        <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p className="font-semibold text-white mb-1">How GeoOutline Works</p>
          <p>
            Inspect the high-resolution Mercator country silhouette (oriented North-up) and type
            your guess into the search bar (up to 6 attempts). Each wrong guess computes the exact
            Haversine distance (in kilometers) between your guessed country and the target country,
            an 8-point compass arrow showing which direction to travel, and a proximity percentage
            (`0%–100%`).
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        {/* Left Column: High-Resolution Cartographic Silhouette Stage */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 sm:p-6 rounded-xl bg-[#0D111A] border border-white/10">
          <div className="w-full flex items-center justify-between text-[11px] sm:text-xs text-slate-400 mb-3 font-mono-tabular">
            <span>MERCATOR SILHOUETTE (N ↑)</span>
            <span>ATTEMPTS: {guesses.length} / 6</span>
          </div>

          <div className="w-56 h-56 sm:w-72 sm:h-72 rounded-xl bg-[#07090E] border border-white/10 flex items-center justify-center relative overflow-hidden p-4 sm:p-6">
            {/* Subtle Cartographic Graticule Lines */}
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.18) 1px, transparent 1px)',
                backgroundSize: '36px 36px'
              }}
            />

            {/* Compass North Indicator */}
            <div className="absolute top-2.5 right-3 text-[10px] font-mono-tabular text-blue-400/80 select-none z-10">
              N ↑
            </div>

            {isLoadingGeo || !highResSvg ? (
              <div className="text-xs font-mono-tabular text-slate-400 z-10">
                Loading cartographic vector...
              </div>
            ) : (
              <svg
                viewBox={highResSvg.viewBox}
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-full select-none z-10 drop-shadow-[0_0_16px_rgba(59,130,246,0.25)]"
                aria-label="Target country geographical silhouette"
                dangerouslySetInnerHTML={{ __html: highResSvg.innerSvgHtml }}
              />
            )}
          </div>

          {showRegionHint && targetCountry && (
            <div className="mt-3 sm:mt-4 text-xs text-amber-300 font-mono-tabular">
              Continent / Region Clue: <strong className="text-white">{targetCountry.region}</strong>
            </div>
          )}
        </div>

        {/* Right Column: Autocomplete Search Input & 6-Slot Telemetry Table */}
        <div className="lg:col-span-7 flex flex-col gap-4 w-full">
          {gameState === 'PLAYING' ? (
            <div className="p-4 sm:p-5 rounded-xl bg-[#0D111A] border border-white/10 flex flex-col gap-3">
              <label
                htmlFor="geo-outline-search"
                className="text-xs font-medium text-slate-300"
              >
                Type a country name to guess ({6 - guesses.length} guesses left · {allCountries.length}{' '}
                nations indexed):
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="geo-outline-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setActiveSuggestionIdx(0);
                  }}
                  onKeyDown={handleKeyDown}
                  autoComplete="off"
                  placeholder="Type country name (e.g., Myanmar, Bhutan, Italy, Norway)..."
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-slate-900 border border-white/15 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Autocomplete Dropdown ONLY appears when the user types in the search box */}
              {searchQuery.trim().length > 0 && (
                <div
                  role="listbox"
                  aria-label="Matching countries"
                  className="flex flex-col gap-1 max-h-56 overflow-y-auto rounded-lg bg-slate-950 border border-white/15 p-1.5"
                >
                  {autocompleteMatches.length > 0 ? (
                    autocompleteMatches.map((c, idx) => {
                      const isHighlighted = idx === activeSuggestionIdx;
                      return (
                        <button
                          key={c.cca2}
                          type="button"
                          role="option"
                          aria-selected={isHighlighted}
                          onClick={() => handleSelectCountry(c)}
                          onMouseEnter={() => setActiveSuggestionIdx(idx)}
                          className={`w-full px-3.5 py-2.5 sm:py-2 text-left rounded-md text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isHighlighted
                              ? 'bg-blue-600 text-white font-semibold'
                              : 'text-slate-200 hover:bg-slate-900'
                          }`}
                        >
                          <span className="truncate">{c.name}</span>
                          <span
                            className={`font-mono-tabular whitespace-nowrap shrink-0 ${
                              isHighlighted ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            {c.region}
                          </span>
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-3 py-2 text-xs text-slate-400">
                      No unguessed country matching "{searchQuery}".
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            targetCountry && (
              <div
                className={`p-4 sm:p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  gameState === 'WON'
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-rose-500/10 border-rose-500/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  {gameState === 'WON' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold text-white text-sm sm:text-base">
                      {gameState === 'WON'
                        ? `Identified ${targetCountry.name} in ${guesses.length} ${
                            guesses.length === 1 ? 'guess' : 'guesses'
                          }!`
                        : `Target Country: ${targetCountry.name}`}
                    </div>
                    <div className="text-xs text-slate-300 mt-1 font-mono-tabular">
                      Capital: {targetCountry.capital} · Region: {targetCountry.region} · Coords:{' '}
                      {targetCountry.lat.toFixed(1)}°, {targetCountry.lng.toFixed(1)}°
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={nextCountryRound}
                  className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Next Country
                </button>
              </div>
            )
          )}

          {/* 6-Row Telemetry Feedback Table */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#0D111A] border border-white/10 flex flex-col gap-2 sm:gap-2.5">
            <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-400 pb-1 border-b border-white/10">
              <span>GUESS HISTORY</span>
              <span>DISTANCE · DIR · PROXIMITY</span>
            </div>

            {Array.from({ length: 6 }).map((_, idx) => {
              const entry = guesses[idx];
              if (!entry) {
                return (
                  <div
                    key={idx}
                    className="h-10 sm:h-11 px-2.5 sm:px-3.5 rounded-lg bg-slate-900/50 border border-white/5 flex items-center justify-between text-[11px] sm:text-xs text-slate-600 font-mono-tabular"
                  >
                    <span>GUESS #{idx + 1}</span>
                    <span>— km · — · —%</span>
                  </div>
                );
              }

              const isExact = entry.feedback.distanceKm === 0;
              return (
                <div
                  key={idx}
                  className={`h-10 sm:h-11 px-2.5 sm:px-3.5 rounded-lg border flex items-center justify-between gap-2 sm:gap-3 text-[11px] sm:text-xs font-mono-tabular ${
                    isExact
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-white'
                      : 'bg-slate-900 border-white/10 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="font-sans font-semibold text-white truncate">
                      {entry.country.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    <span className="text-slate-300">
                      {entry.feedback.distanceKm.toLocaleString()} km
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-amber-300 font-semibold min-w-[42px] sm:min-w-[48px]"
                      title={`Compass bearing ${Math.round(entry.feedback.bearingDegrees)}°`}
                    >
                      <span>{entry.feedback.directionArrow}</span>
                      <span>{entry.feedback.directionCode}</span>
                    </span>
                    <span
                      className={`font-bold min-w-[34px] sm:min-w-[42px] text-right ${
                        entry.feedback.proximityPercent >= 80
                          ? 'text-emerald-400'
                          : entry.feedback.proximityPercent >= 50
                          ? 'text-amber-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {entry.feedback.proximityPercent}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
