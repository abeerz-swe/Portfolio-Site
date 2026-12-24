import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Trophy,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Globe,
  Flame,
  Search
} from 'lucide-react';
import {
  CountryRecord,
  EMBEDDED_COUNTRIES,
  fetchAllCountries,
  matchesCountrySearch
} from '../data/countriesData';
import { sound } from '../utils/sound';

interface FlagStats {
  highScore: number;
  totalCorrect: number;
  runsPlayed: number;
}

export const GameFlagBlitz: React.FC = () => {
  const [countries, setCountries] = useState<CountryRecord[]>(EMBEDDED_COUNTRIES);
  const [gameState, setGameState] = useState<'PLAYING' | 'GAME_OVER'>('PLAYING');
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [newRecordAchieved, setNewRecordAchieved] = useState<boolean>(false);
  const [solvedInRun, setSolvedInRun] = useState<CountryRecord[]>([]);
  const [wrongChoiceName, setWrongChoiceName] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState<number>(0);
  const [imageError, setImageError] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [lastCorrectToast, setLastCorrectToast] = useState<string>('');

  const [stats, setStats] = useState<FlagStats>(() => {
    try {
      const saved = localStorage.getItem('az_flag_blitz_stats');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { highScore: 0, totalCorrect: 0, runsPlayed: 0 };
  });

  const [currentCountry, setCurrentCountry] = useState<CountryRecord>(() => {
    return EMBEDDED_COUNTRIES[Math.floor(Math.random() * EMBEDDED_COUNTRIES.length)];
  });

  // Load full country catalog from REST Countries Open API
  useEffect(() => {
    let active = true;
    fetchAllCountries().then((list) => {
      if (active && list.length > 0) {
        setCountries(list);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const saveStats = (next: FlagStats) => {
    setStats(next);
    try {
      localStorage.setItem('az_flag_blitz_stats', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const pickNextCountry = useCallback(
    (alreadySolved: CountryRecord[]) => {
      const solvedCodes = new Set(alreadySolved.map((c) => c.cca2));
      const pool = countries.filter(
        (c) => !solvedCodes.has(c.cca2) && c.cca2 !== currentCountry.cca2
      );
      const source = pool.length > 0 ? pool : countries;
      const next = source[Math.floor(Math.random() * source.length)];
      setImageError(false);
      setCurrentCountry(next);
      setSearchQuery('');
      setActiveSuggestionIdx(0);
    },
    [countries, currentCountry.cca2]
  );

  // Autocomplete search results (only shown when user types in the search box)
  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return countries
      .filter((c) => matchesCountrySearch(c, q))
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        return a.name.localeCompare(b.name);
      });
  }, [countries, searchQuery]);

  const handleGuess = (guessedCountry: CountryRecord) => {
    if (gameState !== 'PLAYING') return;

    if (guessedCountry.cca2 === currentCountry.cca2) {
      sound.playSuccess();
      const nextStreak = currentStreak + 1;
      const nextSolved = [...solvedInRun, currentCountry];
      setCurrentStreak(nextStreak);
      setSolvedInRun(nextSolved);
      setLastCorrectToast(`✓ Correct: ${currentCountry.name}`);

      const isNewHigh = nextStreak > stats.highScore;
      if (isNewHigh) {
        setNewRecordAchieved(true);
      }
      saveStats({
        highScore: Math.max(stats.highScore, nextStreak),
        totalCorrect: stats.totalCorrect + 1,
        runsPlayed: stats.runsPlayed
      });

      pickNextCountry(nextSolved);
    } else {
      // Sudden death: 1 wrong guess ends the streak and records high score
      sound.playError();
      setWrongChoiceName(guessedCountry.name);
      setGameState('GAME_OVER');
      saveStats({
        highScore: Math.max(stats.highScore, currentStreak),
        totalCorrect: stats.totalCorrect,
        runsPlayed: stats.runsPlayed + 1
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredCountries.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev + 1) % filteredCountries.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) =>
        prev - 1 < 0 ? filteredCountries.length - 1 : prev - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filteredCountries[activeSuggestionIdx] || filteredCountries[0];
      if (chosen) {
        handleGuess(chosen);
      }
    }
  };

  const startNewRun = () => {
    sound.playTap();
    setCurrentStreak(0);
    setSolvedInRun([]);
    setWrongChoiceName('');
    setNewRecordAchieved(false);
    setLastCorrectToast('');
    setGameState('PLAYING');
    pickNextCountry([]);
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Top HUD */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="text-[11px] sm:text-xs text-slate-400">
            02 · Flag Blitz · REST Countries v3.1 & FlagCDN Open APIs
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
            Sudden-Death World Flag Streak
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
          <div className="grid grid-cols-3 sm:flex sm:items-center gap-2 sm:gap-5 text-[11px] sm:text-xs font-mono-tabular bg-slate-900/60 sm:bg-transparent p-2.5 sm:p-0 rounded-lg border border-white/5 sm:border-0 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5">
              <span className="text-slate-400 inline-flex items-center justify-center gap-1">
                <Flame className="w-3.5 h-3.5 text-emerald-400" />
                <span>STREAK</span>
              </span>
              <span className="text-sm sm:text-base font-bold text-emerald-400">
                {currentStreak}
              </span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-slate-700">·</span>
            <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5">
              <span className="text-slate-400 inline-flex items-center justify-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>BEST</span>
              </span>
              <span className="text-sm sm:text-base font-bold text-amber-400">
                {stats.highScore}
              </span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-slate-700">·</span>
            <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5">
              <span className="text-slate-500">NATIONS</span>
              <span className="text-sm sm:text-xs text-white font-semibold">
                {countries.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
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
              onClick={startNewRun}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Run</span>
            </button>
          </div>
        </div>
      </div>

      {showRules && (
        <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p className="font-semibold text-white mb-1">Sudden-Death Flag Rules</p>
          <p>
            Identify as many sovereign country flags in a row as you can by typing the country’s
            name into the autocompleting search box. Each correct guess increments your streak and
            immediately deals a new flag from the live{' '}
            <span className="text-white font-medium">REST Countries v3.1 API</span>. One wrong
            answer ends the run and locks in your personal High Score.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        {/* Left Column: Flag Display Stage */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-4 sm:p-8 rounded-xl bg-[#0D111A] border border-white/10 min-h-[190px] sm:min-h-[320px]">
          <div className="w-full max-w-[260px] sm:max-w-md aspect-[3/2] rounded-xl overflow-hidden bg-slate-900 border border-white/15 flex items-center justify-center shadow-lg relative">
            {!imageError ? (
              <img
                src={currentCountry.flagUrl}
                alt="Mystery sovereign flag to identify"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-contain p-2 select-none"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center gap-2">
                <Globe className="w-10 h-10 sm:w-12 sm:h-12 text-blue-400" />
                <div className="text-xs sm:text-sm font-semibold text-white">
                  Flag Asset Fallback ({currentCountry.region})
                </div>
                <div className="text-xs text-slate-400">
                  Capital hint: {currentCountry.capital}
                </div>
              </div>
            )}
          </div>

          {lastCorrectToast && gameState === 'PLAYING' && (
            <div className="mt-3 sm:mt-4 text-xs font-medium text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{lastCorrectToast}</span>
            </div>
          )}
        </div>

        {/* Right Column: Autocompleting Search Box or Game Over Summary */}
        <div className="lg:col-span-5 flex flex-col gap-4 w-full">
          {gameState === 'PLAYING' ? (
            <div className="p-4 sm:p-6 rounded-xl bg-[#0D111A] border border-white/10 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>Flag #{currentStreak + 1} in Current Run</span>
                <span className="font-mono-tabular text-amber-400">
                  {currentStreak >= stats.highScore && currentStreak > 0
                    ? '★ New High Score Pace!'
                    : `High Score to beat: ${stats.highScore}`}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                <label
                  htmlFor="flag-search-input"
                  className="text-xs font-medium text-slate-300"
                >
                  Type the country name to guess this flag:
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="flag-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setActiveSuggestionIdx(0);
                    }}
                    onKeyDown={handleKeyDown}
                    autoComplete="off"
                    placeholder="Type country name (e.g., Myanmar, Bhutan, Japan)..."
                    className="w-full pl-10 pr-3.5 py-3 rounded-lg bg-slate-900 border border-white/15 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Autocomplete Suggestions Dropdown */}
                {searchQuery.trim().length > 0 && (
                  <div
                    role="listbox"
                    aria-label="Matching countries"
                    className="flex flex-col gap-1 max-h-56 overflow-y-auto rounded-lg bg-slate-950 border border-white/15 p-1.5"
                  >
                    {filteredCountries.length > 0 ? (
                      filteredCountries.map((c, idx) => {
                        const isHighlighted = idx === activeSuggestionIdx;
                        return (
                          <button
                            key={c.cca2}
                            type="button"
                            role="option"
                            aria-selected={isHighlighted}
                            onClick={() => handleGuess(c)}
                            onMouseEnter={() => setActiveSuggestionIdx(idx)}
                            className={`w-full px-3.5 py-2.5 text-left rounded-md text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              isHighlighted
                                ? 'bg-blue-600 text-white font-semibold'
                                : 'text-slate-200 hover:bg-slate-900'
                            }`}
                          >
                            <span className="truncate">{c.name}</span>
                            <span
                              className={`text-xs font-mono-tabular whitespace-nowrap shrink-0 ${
                                isHighlighted ? 'text-blue-100' : 'text-slate-400'
                              }`}
                            >
                              {c.region}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-2.5 text-xs text-slate-400">
                        No country matching "{searchQuery}".
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Streak Trail */}
              {solvedInRun.length > 0 && (
                <div className="pt-3 border-t border-white/10">
                  <div className="text-xs text-slate-400 mb-2">
                    Cleared in this run ({solvedInRun.length}):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {solvedInRun.slice(-8).map((c) => (
                      <span
                        key={c.cca2}
                        className="text-xs text-slate-300 font-mono-tabular"
                      >
                        {c.name} ·
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 sm:p-6 rounded-xl bg-[#0D111A] border border-white/10 flex flex-col gap-4">
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white text-sm sm:text-base">
                    Streak Ended at {currentStreak} {currentStreak === 1 ? 'Flag' : 'Flags'}
                  </div>
                  <p className="text-xs text-rose-200 mt-1">
                    You guessed <span className="font-semibold text-white">{wrongChoiceName}</span>,
                    but this flag belongs to{' '}
                    <span className="font-semibold text-emerald-300">{currentCountry.name}</span>.
                  </p>
                </div>
              </div>

              {newRecordAchieved && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    <strong className="text-white">New All-Time High Score!</strong> You set a new
                    personal record of {currentStreak} consecutive flags.
                  </span>
                </div>
              )}

              {/* Country Telemetry Fact Box from REST Countries API */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col gap-2 text-xs">
                <div className="font-semibold text-white text-sm">{currentCountry.name}</div>
                <div className="text-slate-400 flex flex-wrap items-center gap-2 font-mono-tabular">
                  <span>Region: {currentCountry.region}</span>
                  <span>·</span>
                  <span>Capital: {currentCountry.capital}</span>
                  <span>·</span>
                  <span>Pop: {currentCountry.population.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={startNewRun}
                className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again (High Score: {stats.highScore})
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
