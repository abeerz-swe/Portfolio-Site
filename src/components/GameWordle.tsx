import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw, HelpCircle, Sparkles, CheckCircle2, XCircle, BookOpen } from 'lucide-react';
import {
  TARGET_WORDS,
  fetchDynamicFiveLetterWords,
  fetchWordDefinition,
  validateWordOpenApi,
  WordDefinition
} from '../data/wordleData';
import { sound } from '../utils/sound';

type LetterStatus = 'correct' | 'present' | 'absent' | 'empty';

interface EvaluatedLetter {
  letter: string;
  status: LetterStatus;
}

interface WordleStats {
  played: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
];

function evaluateGuess(guess: string, target: string): EvaluatedLetter[] {
  const result: EvaluatedLetter[] = Array.from({ length: 5 }, (_, i) => ({
    letter: guess[i] || '',
    status: 'absent' as LetterStatus
  }));

  const targetChars = target.split('');
  const usedTarget = [false, false, false, false, false];

  // Pass 1: Exact position matches
  for (let i = 0; i < 5; i++) {
    if (guess[i] === targetChars[i]) {
      result[i].status = 'correct';
      usedTarget[i] = true;
    }
  }

  // Pass 2: Misplaced matches
  for (let i = 0; i < 5; i++) {
    if (result[i].status === 'correct') continue;
    const foundIdx = targetChars.findIndex((ch, idx) => ch === guess[i] && !usedTarget[idx]);
    if (foundIdx !== -1) {
      result[i].status = 'present';
      usedTarget[foundIdx] = true;
    }
  }

  return result;
}

export const GameWordle: React.FC = () => {
  const [wordPool, setWordPool] = useState<string[]>(TARGET_WORDS);
  const [targetWord, setTargetWord] = useState<string>(() => {
    return TARGET_WORDS[Math.floor(Math.random() * TARGET_WORDS.length)];
  });
  const [guesses, setGuesses] = useState<EvaluatedLetter[][]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [gameState, setGameState] = useState<'PLAYING' | 'WON' | 'LOST'>('PLAYING');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [definition, setDefinition] = useState<WordDefinition | null>(null);
  const [hintRevealed, setHintRevealed] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);

  const [stats, setStats] = useState<WordleStats>(() => {
    try {
      const saved = localStorage.getItem('az_wordle_stats');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { played: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
  });

  // Enrich word bank from Datamuse Open API on mount
  useEffect(() => {
    let active = true;
    fetchDynamicFiveLetterWords().then((words) => {
      if (active && words.length > 0) {
        setWordPool(words);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Pre-fetch definition for current target word
  useEffect(() => {
    let active = true;
    setDefinition(null);
    fetchWordDefinition(targetWord).then((def) => {
      if (active) setDefinition(def);
    });
    return () => {
      active = false;
    };
  }, [targetWord]);

  const saveStats = (nextStats: WordleStats) => {
    setStats(nextStats);
    try {
      localStorage.setItem('az_wordle_stats', JSON.stringify(nextStats));
    } catch {
      // ignore
    }
  };

  const startNewRound = useCallback(() => {
    sound.playTap();
    const available = wordPool.filter((w) => w !== targetWord);
    const next =
      available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : TARGET_WORDS[Math.floor(Math.random() * TARGET_WORDS.length)];
    setTargetWord(next);
    setGuesses([]);
    setCurrentInput('');
    setGameState('PLAYING');
    setStatusMessage('');
    setHintRevealed(false);
  }, [wordPool, targetWord]);

  const submitCurrentGuess = useCallback(async () => {
    if (gameState !== 'PLAYING' || isValidating) return;

    if (currentInput.length < 5) {
      sound.playError();
      setStatusMessage('Enter a 5-letter word before submitting.');
      return;
    }

    setIsValidating(true);
    const valid = await validateWordOpenApi(currentInput);
    setIsValidating(false);

    if (!valid) {
      sound.playError();
      setStatusMessage(`"${currentInput}" is not a recognized 5-letter English word.`);
      return;
    }

    const evaluated = evaluateGuess(currentInput, targetWord);
    const nextGuesses = [...guesses, evaluated];
    setGuesses(nextGuesses);
    setCurrentInput('');
    setStatusMessage('');

    if (currentInput === targetWord) {
      sound.playSuccess();
      setGameState('WON');
      const nextStreak = stats.currentStreak + 1;
      saveStats({
        played: stats.played + 1,
        wins: stats.wins + 1,
        currentStreak: nextStreak,
        maxStreak: Math.max(stats.maxStreak, nextStreak)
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
  }, [currentInput, gameState, guesses, isValidating, stats, targetWord]);

  const handleKeyInput = useCallback(
    (key: string) => {
      if (gameState !== 'PLAYING') return;
      setStatusMessage('');

      if (key === 'ENTER') {
        submitCurrentGuess();
      } else if (key === 'BACK' || key === 'BACKSPACE') {
        if (currentInput.length > 0) {
          sound.playTap();
          setCurrentInput((prev) => prev.slice(0, -1));
        }
      } else if (/^[A-Z]$/.test(key) && currentInput.length < 5) {
        sound.playTap();
        setCurrentInput((prev) => prev + key);
      }
    },
    [currentInput.length, gameState, submitCurrentGuess]
  );

  // Physical keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      const upper = e.key.toUpperCase();
      if (upper === 'ENTER' || upper === 'BACKSPACE' || /^[A-Z]$/.test(upper)) {
        e.preventDefault();
        handleKeyInput(upper);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeyInput]);

  // Aggregate keyboard letter status
  const keyboardStatuses: Record<string, LetterStatus> = {};
  guesses.forEach((row) => {
    row.forEach(({ letter, status }) => {
      const current = keyboardStatuses[letter];
      if (status === 'correct') {
        keyboardStatuses[letter] = 'correct';
      } else if (status === 'present' && current !== 'correct') {
        keyboardStatuses[letter] = 'present';
      } else if (status === 'absent' && !current) {
        keyboardStatuses[letter] = 'absent';
      }
    });
  });

  const winRate = stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : 0;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Top HUD Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="text-[11px] sm:text-xs text-slate-400">
            01 · Wordle Unlimited · Datamuse & Free Dictionary Open APIs
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
            Unlimited 5-Letter Lexicon Puzzle
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
          {/* Responsive 4-Metric Strip */}
          <div className="grid grid-cols-4 sm:flex sm:items-center gap-2 sm:gap-5 text-[11px] sm:text-xs text-slate-300 font-mono-tabular bg-slate-900/60 sm:bg-transparent p-2.5 sm:p-0 rounded-lg border border-white/5 sm:border-0 text-center sm:text-left">
            <div>
              <span className="block sm:inline text-slate-500">PLAYED </span>
              <span className="text-white font-semibold">{stats.played}</span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-slate-700">·</span>
            <div>
              <span className="block sm:inline text-slate-500">WIN </span>
              <span className="text-white font-semibold">{winRate}%</span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-slate-700">·</span>
            <div>
              <span className="block sm:inline text-slate-500">STREAK </span>
              <span className="text-emerald-400 font-semibold">{stats.currentStreak}</span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-slate-700">·</span>
            <div>
              <span className="block sm:inline text-slate-500">BEST </span>
              <span className="text-amber-400 font-semibold">{stats.maxStreak}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setHintRevealed(true)}
              disabled={hintRevealed || gameState !== 'PLAYING'}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700 disabled:opacity-40 rounded-lg border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{hintRevealed ? 'Clue Active' : 'Clue'}</span>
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
              onClick={startNewRound}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New Word</span>
            </button>
          </div>
        </div>
      </div>

      {showRules && (
        <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p className="font-semibold text-white mb-1">How Wordle Unlimited Works</p>
          <p>
            Guess the hidden 5-letter word in up to 6 tries. Unlike daily lockouts, you can play
            unlimited consecutive rounds. Green tiles (
            <span className="text-emerald-400 font-semibold">✓ Exact</span>) indicate a letter in
            the exact spot; Amber tiles (
            <span className="text-amber-400 font-semibold">~ Misplaced</span>) indicate a letter in
            the word but in another position; Slate tiles indicate the letter is not in the word.
            Only real 5-letter English words verified by our lexicon and Free Dictionary API are
            accepted.
          </p>
        </div>
      )}

      {/* Clue Banner */}
      {hintRevealed && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-center justify-between gap-4">
          <div>
            <span className="font-semibold text-amber-400">Open API Lexicon Clue:</span> Starts with{' '}
            <span className="font-mono-tabular font-bold text-white">"{targetWord[0]}"</span> and
            ends with{' '}
            <span className="font-mono-tabular font-bold text-white">"{targetWord[4]}"</span>
            {definition?.partOfSpeech ? ` · Part of speech: ${definition.partOfSpeech}` : ''}
          </div>
        </div>
      )}

      {/* Main Arena Split: 6x5 Board on Left, Telemetry / Definition / Outcome on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* 6x5 Grid + Fluid Mobile Keyboard */}
        <div className="lg:col-span-7 flex flex-col items-center gap-5 sm:gap-6 w-full">
          <div
            className="grid grid-rows-6 gap-1.5 sm:gap-2"
            role="grid"
            aria-label="Wordle 6 by 5 board"
          >
            {Array.from({ length: 6 }).map((_, rowIdx) => {
              const submittedRow = guesses[rowIdx];
              const isCurrentRow = rowIdx === guesses.length && gameState === 'PLAYING';

              return (
                <div key={rowIdx} className="grid grid-cols-5 gap-1.5 sm:gap-2" role="row">
                  {Array.from({ length: 5 }).map((__, colIdx) => {
                    let letter = '';
                    let status: LetterStatus = 'empty';

                    if (submittedRow) {
                      letter = submittedRow[colIdx].letter;
                      status = submittedRow[colIdx].status;
                    } else if (isCurrentRow) {
                      letter = currentInput[colIdx] || '';
                    }

                    let tileClasses = 'bg-[#0D111A] border-white/15 text-white';
                    let badgeSymbol = '';

                    if (status === 'correct') {
                      tileClasses =
                        'bg-emerald-600/90 border-emerald-400 text-white shadow-sm';
                      badgeSymbol = '✓';
                    } else if (status === 'present') {
                      tileClasses =
                        'bg-amber-500/90 border-amber-300 text-slate-950 shadow-sm';
                      badgeSymbol = '~';
                    } else if (status === 'absent') {
                      tileClasses =
                        'bg-slate-800/90 border-slate-700 text-slate-400';
                    } else if (letter) {
                      tileClasses =
                        'bg-slate-900 border-blue-400/70 text-white';
                    }

                    return (
                      <div
                        key={colIdx}
                        role="gridcell"
                        className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg border flex items-center justify-center text-lg sm:text-xl font-bold font-mono-tabular select-none transition-transform duration-150 ${tileClasses}`}
                      >
                        <span>{letter}</span>
                        {badgeSymbol && (
                          <span
                            aria-hidden="true"
                            className="absolute top-0.5 right-1 text-[9px] sm:text-[10px] font-mono opacity-80"
                          >
                            {badgeSymbol}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {statusMessage && (
            <div className="text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/25 px-3.5 py-2 rounded-lg text-center">
              {statusMessage}
            </div>
          )}

          {/* Fluid Responsive On-Screen QWERTY Keyboard (Zero Horizontal Overflow on 320px+ Phones) */}
          <div className="w-full max-w-md flex flex-col gap-1.5 select-none">
            {KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5 w-full">
                {row.map((keyLabel) => {
                  const st = keyboardStatuses[keyLabel];
                  let keyStyle =
                    'bg-slate-800/90 hover:bg-slate-700 active:bg-slate-600 text-slate-100 border-white/10';
                  if (st === 'correct') {
                    keyStyle =
                      'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400';
                  } else if (st === 'present') {
                    keyStyle =
                      'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300';
                  } else if (st === 'absent') {
                    keyStyle = 'bg-slate-900/90 text-slate-500 border-white/5';
                  }

                  const isWide = keyLabel === 'ENTER' || keyLabel === 'BACK';

                  return (
                    <button
                      key={keyLabel}
                      type="button"
                      onClick={() => handleKeyInput(keyLabel)}
                      disabled={gameState !== 'PLAYING'}
                      className={`${
                        isWide
                          ? 'flex-[1.5] max-w-[66px] px-1 text-[10px] sm:text-xs'
                          : 'flex-1 max-w-[42px] text-xs sm:text-sm'
                      } min-w-0 h-11 sm:h-12 rounded-md border font-semibold font-mono-tabular transition-colors flex items-center justify-center cursor-pointer ${keyStyle}`}
                    >
                      {keyLabel === 'BACK' ? '⌫' : keyLabel}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Live Round Summary & Open Dictionary API Panel */}
        <div className="lg:col-span-5 flex flex-col gap-4 w-full">
          <div className="p-4 sm:p-6 rounded-xl bg-[#0D111A] border border-white/10 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-400">
                Round Status · Attempt {guesses.length} of 6
              </span>
              <span className="text-xs font-mono-tabular text-blue-400">
                {isValidating ? 'Checking Dictionary...' : 'Dictionary Ready'}
              </span>
            </div>

            {gameState === 'PLAYING' ? (
              <div className="py-2 sm:py-4 flex flex-col gap-3">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Tap the on-screen keys or type on your keyboard to test 5-letter English words.
                  Every round pulls live definitions from the{' '}
                  <span className="text-white font-medium">Free Dictionary API</span> and{' '}
                  <span className="text-white font-medium">Datamuse Open API</span>.
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] sm:text-xs">
                  <div className="p-2 sm:p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                    <span className="font-bold">✓ Green</span> · Exact
                  </div>
                  <div className="p-2 sm:p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300">
                    <span className="font-bold">~ Amber</span> · Misplaced
                  </div>
                  <div className="p-2 sm:p-2.5 rounded-lg bg-slate-800/80 border border-white/10 text-slate-400">
                    <span className="font-bold">Slate</span> · Absent
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 pt-1">
                <div
                  className={`p-4 rounded-xl border flex items-start gap-3 ${
                    gameState === 'WON'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                  }`}
                >
                  {gameState === 'WON' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold text-sm sm:text-base text-white">
                      {gameState === 'WON'
                        ? `Solved in ${guesses.length} ${
                            guesses.length === 1 ? 'guess' : 'guesses'
                          }!`
                        : `Round Over — Target Word: ${targetWord}`}
                    </div>
                    <p className="text-xs mt-1 opacity-90">
                      {gameState === 'WON'
                        ? 'Your streak has been updated. Ready for the next word?'
                        : 'No daily wait required—launch a fresh word immediately.'}
                    </p>
                  </div>
                </div>

                {/* Dictionary Definition Card */}
                {definition && (
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-medium text-blue-400">
                        <BookOpen className="w-3.5 h-3.5" />
                        Dictionary Entry
                      </span>
                      <span>{definition.source}</span>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-lg font-bold font-mono-tabular text-white">
                        {definition.word}
                      </span>
                      {definition.phonetic && (
                        <span className="text-xs text-slate-400">{definition.phonetic}</span>
                      )}
                      <span className="text-xs italic text-amber-400">
                        {definition.partOfSpeech}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {definition.definition}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={startNewRound}
                  className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Next Word
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
