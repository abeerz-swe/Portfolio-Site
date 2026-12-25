import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Film,
  User,
  RotateCcw,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  ArrowDown,
  Search,
  AlertTriangle
} from 'lucide-react';
import {
  ACTORS_MAP,
  MOVIES_MAP,
  ActorNode,
  MovieNode,
  searchCatalogEntities,
  searchLiveCinemaEntities,
  verifyActorMovieConnection,
  ChainPuzzle,
  generateCastChainPuzzle,
  fetchEntityOpenMetadata,
  loadExtendedMovieDatabase,
  subscribeDatabaseUpdates,
  getDatabaseStats
} from '../data/castChainData';
import { sound } from '../utils/sound';

interface ChainStepNode {
  type: 'actor' | 'movie';
  id: string;
  label: string;
  sublabel: string;
  wikiSlug?: string;
  thumbnailUrl?: string;
  guessNumber?: number;
}

const MAX_ATTEMPTS = 6;

// Helper for severity color coding relative to 6-guess target par (allows guessing past 6)
function getSeverityTheme(attemptsUsed: number) {
  if (attemptsUsed <= 2) {
    return {
      label: `${attemptsUsed} / ${MAX_ATTEMPTS} Par · ${MAX_ATTEMPTS - attemptsUsed} Under Par (Safe)`,
      arrowColor: 'text-emerald-400',
      lineBg: 'bg-emerald-500/40',
      badgeBg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
      borderAccent: 'border-emerald-500/50'
    };
  }
  if (attemptsUsed <= 5) {
    return {
      label: `${attemptsUsed} / ${MAX_ATTEMPTS} Par · ${MAX_ATTEMPTS - attemptsUsed} Left for Par (Caution)`,
      arrowColor: 'text-amber-400',
      lineBg: 'bg-amber-500/40',
      badgeBg: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
      borderAccent: 'border-amber-500/50'
    };
  }
  return {
    label:
      attemptsUsed === MAX_ATTEMPTS
        ? `${attemptsUsed} / ${MAX_ATTEMPTS} Par · At Par Limit`
        : `${attemptsUsed} Guesses · +${attemptsUsed - MAX_ATTEMPTS} Over Par`,
    arrowColor: 'text-rose-400',
    lineBg: 'bg-rose-500/50',
    badgeBg: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
    borderAccent: 'border-rose-500/60'
  };
}

// Component that fetches and renders an Actor Photograph or Movie Poster from Wikipedia / TVMaze Open APIs
const EntityMediaThumb: React.FC<{
  nameOrTitle: string;
  wikiSlug?: string;
  knownThumbUrl?: string;
  entityType: 'actor' | 'movie';
  size?: 'md' | 'lg';
}> = ({ nameOrTitle, wikiSlug, knownThumbUrl, entityType, size = 'md' }) => {
  const [thumbUrl, setThumbUrl] = useState<string | undefined>(knownThumbUrl);
  const [imgError, setImgError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setImgError(false);
    if (knownThumbUrl) {
      setThumbUrl(knownThumbUrl);
    }
    fetchEntityOpenMetadata(nameOrTitle, wikiSlug, entityType, knownThumbUrl).then((meta) => {
      if (active && meta.thumbnailUrl) {
        setThumbUrl(meta.thumbnailUrl);
      }
    });
    return () => {
      active = false;
    };
  }, [nameOrTitle, wikiSlug, knownThumbUrl, entityType]);

  const dimensions =
    size === 'lg'
      ? 'w-16 h-24 sm:w-32 sm:h-44'
      : 'w-14 h-20 sm:w-24 sm:h-32';

  return (
    <div
      className={`${dimensions} rounded-lg overflow-hidden bg-slate-900 border border-white/15 flex items-center justify-center relative shrink-0 shadow-md`}
    >
      {thumbUrl && !imgError ? (
        <img
          src={thumbUrl}
          alt={nameOrTitle}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover select-none"
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-1.5 sm:p-2 text-center gap-1">
          {entityType === 'movie' ? (
            <Film className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400/80" />
          ) : (
            <User className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400/80" />
          )}
          <span className="text-[9px] sm:text-[10px] font-mono-tabular text-slate-400 line-clamp-2 leading-tight">
            {nameOrTitle}
          </span>
        </div>
      )}
    </div>
  );
};

export const GameCastChain: React.FC = () => {
  const [dbStats, setDbStats] = useState(() => getDatabaseStats());

  const [pathsSolved, setPathsSolved] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('az_castchain_solved')) || 0;
    } catch {
      return 0;
    }
  });

  const [playedPuzzleIds, setPlayedPuzzleIds] = useState<string[]>([]);
  const [selectedMode, setSelectedMode] = useState<'mixed' | 'actor_actor' | 'actor_movie' | 'movie_actor'>('mixed');
  const [puzzle, setPuzzle] = useState<ChainPuzzle>(() => generateCastChainPuzzle([]));
  const [chain, setChain] = useState<ChainStepNode[]>(() => [
    {
      type: puzzle.startNode.type,
      id: puzzle.startNode.id,
      label: puzzle.startNode.label,
      sublabel: puzzle.startNode.sublabel,
      wikiSlug: puzzle.startNode.wikiSlug,
      thumbnailUrl: puzzle.startNode.thumbnailUrl
    }
  ]);

  const [attemptsUsed, setAttemptsUsed] = useState<number>(0);
  const [gameState, setGameState] = useState<'PLAYING' | 'WON' | 'LOST'>('PLAYING');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [liveResults, setLiveResults] = useState<(ActorNode | MovieNode)[]>([]);
  const [isSearchingOpenApi, setIsSearchingOpenApi] = useState<boolean>(false);
  const [isVerifyingLink, setIsVerifyingLink] = useState<boolean>(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState<number>(0);
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: 'error' | 'info' | 'success';
    text: string;
  } | null>(null);
  const [showHintPanel, setShowHintPanel] = useState<boolean>(false);
  const [showStartHint, setShowStartHint] = useState<boolean>(false);
  const [showTargetHint, setShowTargetHint] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);

  // Trigger multi-decade (1970s-2020s) movie & cast database ingestion on mount
  useEffect(() => {
    const unsubscribe = subscribeDatabaseUpdates(() => {
      setDbStats(getDatabaseStats());
    });
    loadExtendedMovieDatabase();
    return unsubscribe;
  }, []);

  const incrementSolved = () => {
    setPathsSolved((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem('az_castchain_solved', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const currentTip = chain[chain.length - 1];
  const expectedStepType: 'movie' | 'actor' = currentTip.type === 'actor' ? 'movie' : 'actor';

  // Debounced live Wikipedia Open API search when user types >= 2 characters
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setLiveResults([]);
      setIsSearchingOpenApi(false);
      return;
    }

    let active = true;
    setIsSearchingOpenApi(true);
    const timer = setTimeout(() => {
      searchLiveCinemaEntities(q, expectedStepType).then((items) => {
        if (active) {
          setLiveResults(items);
          setIsSearchingOpenApi(false);
        }
      });
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, expectedStepType]);

  const launchPuzzleWithMode = useCallback(
    (modeOverride?: 'mixed' | 'actor_actor' | 'actor_movie' | 'movie_actor') => {
      sound.playTap();
      const activeMode = modeOverride ?? selectedMode;
      const nextHistory = [...playedPuzzleIds.slice(-60), puzzle.id];
      const nextPuzzle = generateCastChainPuzzle(
        nextHistory,
        activeMode === 'mixed' ? undefined : activeMode
      );
      setPlayedPuzzleIds(nextHistory);
      setPuzzle(nextPuzzle);
      setChain([
        {
          type: nextPuzzle.startNode.type,
          id: nextPuzzle.startNode.id,
          label: nextPuzzle.startNode.label,
          sublabel: nextPuzzle.startNode.sublabel,
          wikiSlug: nextPuzzle.startNode.wikiSlug,
          thumbnailUrl: nextPuzzle.startNode.thumbnailUrl
        }
      ]);
      setAttemptsUsed(0);
      setSearchQuery('');
      setLiveResults([]);
      setActiveSuggestionIdx(0);
      setFeedbackMsg(null);
      setShowHintPanel(false);
      setShowStartHint(false);
      setShowTargetHint(false);
      setGameState('PLAYING');
    },
    [playedPuzzleIds, puzzle.id, selectedMode]
  );

  const startNewPuzzle = useCallback(() => {
    launchPuzzleWithMode();
  }, [launchPuzzleWithMode]);

  const usedNodeIds = useMemo(() => new Set(chain.map((n) => n.id)), [chain]);

  // Combine ranked search across 12,000+ movies / 30,000+ actors with live Wikipedia Open API results
  const autocompleteOptions = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];

    const catalogMatches = searchCatalogEntities(q, expectedStepType, usedNodeIds, 40);

    if (expectedStepType === 'movie') {
      const seenTitles = new Set(
        (catalogMatches as MovieNode[]).map((m) => m.title.toLowerCase())
      );
      const extra = (liveResults as MovieNode[]).filter(
        (m) => m.title && !seenTitles.has(m.title.toLowerCase()) && !usedNodeIds.has(m.id)
      );
      return [...catalogMatches, ...extra];
    } else {
      const seenNames = new Set(
        (catalogMatches as ActorNode[]).map((a) => a.name.toLowerCase())
      );
      const extra = (liveResults as ActorNode[]).filter(
        (a) => a.name && !seenNames.has(a.name.toLowerCase()) && !usedNodeIds.has(a.id)
      );
      return [...catalogMatches, ...extra];
    }
  }, [expectedStepType, searchQuery, usedNodeIds, liveResults, dbStats.version]);

  const handleSelectMovie = async (movieId: string) => {
    if (gameState !== 'PLAYING' || expectedStepType !== 'movie' || isVerifyingLink) return;
    const movie = MOVIES_MAP.get(movieId);
    const currentActor = ACTORS_MAP.get(currentTip.id);
    if (!movie || !currentActor) return;

    setIsVerifyingLink(true);
    const isConnected = await verifyActorMovieConnection(currentActor, movie);
    const targetActor =
      puzzle.targetNode.type === 'actor' ? ACTORS_MAP.get(puzzle.targetNode.id) : undefined;
    const bridgesToTargetActor =
      isConnected && targetActor
        ? await verifyActorMovieConnection(targetActor, movie)
        : false;
    setIsVerifyingLink(false);

    const nextAttempts = attemptsUsed + 1;
    setAttemptsUsed(nextAttempts);
    setSearchQuery('');
    setActiveSuggestionIdx(0);

    if (isConnected) {
      const movieStep: ChainStepNode = {
        type: 'movie',
        id: movie.id,
        label: movie.title,
        sublabel: `${movie.year}`,
        wikiSlug: movie.wikiSlug,
        thumbnailUrl: movie.thumbnailUrl,
        guessNumber: nextAttempts
      };

      if (puzzle.targetNode.type === 'movie' && movie.id === puzzle.targetNode.id) {
        setChain([...chain, movieStep]);
        sound.playSuccess();
        setGameState('WON');
        setFeedbackMsg({
          type: 'success',
          text: `Connected ${puzzle.startNode.label} to ${puzzle.targetNode.label} in ${nextAttempts} ${
            nextAttempts === 1 ? 'guess' : 'guesses'
          }!`
        });
        incrementSolved();
      } else if (bridgesToTargetActor && targetActor) {
        setChain([
          ...chain,
          movieStep,
          {
            type: 'actor',
            id: puzzle.targetNode.id,
            label: puzzle.targetNode.label,
            sublabel: puzzle.targetNode.sublabel,
            wikiSlug: puzzle.targetNode.wikiSlug,
            thumbnailUrl: puzzle.targetNode.thumbnailUrl,
            guessNumber: nextAttempts
          }
        ]);
        sound.playSuccess();
        setGameState('WON');
        setFeedbackMsg({
          type: 'success',
          text: `✓ ${movie.title} starred both ${currentActor.name} and ${targetActor.name} — Path Complete!`
        });
        incrementSolved();
      } else {
        setChain([...chain, movieStep]);
        sound.playStep();
        setFeedbackMsg({
          type: 'info',
          text: `✓ Guess #${nextAttempts}: ${currentActor.name} appeared in ${movie.title}. Now search for a co-star from ${movie.title}!`
        });
      }
    } else {
      sound.playError();
      setFeedbackMsg({
        type: 'error',
        text: `✗ ${currentActor.name} was not in ${movie.title} (Guess #${nextAttempts} · keep trying or Give Up to reveal path).`
      });
    }
  };

  const handleSelectActor = async (actorId: string) => {
    if (gameState !== 'PLAYING' || expectedStepType !== 'actor' || isVerifyingLink) return;
    const actor = ACTORS_MAP.get(actorId);
    const currentMovie = MOVIES_MAP.get(currentTip.id);
    if (!actor || !currentMovie) return;

    setIsVerifyingLink(true);
    const isConnected = await verifyActorMovieConnection(actor, currentMovie);
    const targetMovie =
      puzzle.targetNode.type === 'movie' ? MOVIES_MAP.get(puzzle.targetNode.id) : undefined;
    const bridgesToTargetMovie =
      isConnected && targetMovie
        ? await verifyActorMovieConnection(actor, targetMovie)
        : false;
    setIsVerifyingLink(false);

    const nextAttempts = attemptsUsed + 1;
    setAttemptsUsed(nextAttempts);
    setSearchQuery('');
    setActiveSuggestionIdx(0);

    if (isConnected) {
      const actorNode: ChainStepNode = {
        type: 'actor',
        id: actor.id,
        label: actor.name,
        sublabel: 'Co-Star',
        wikiSlug: actor.wikiSlug,
        thumbnailUrl: actor.thumbnailUrl,
        guessNumber: nextAttempts
      };

      if (puzzle.targetNode.type === 'actor' && actor.id === puzzle.targetNode.id) {
        setChain([...chain, actorNode]);
        sound.playSuccess();
        setGameState('WON');
        setFeedbackMsg({
          type: 'success',
          text: `Connected ${puzzle.startNode.label} to ${puzzle.targetNode.label} in ${nextAttempts} ${
            nextAttempts === 1 ? 'guess' : 'guesses'
          }!`
        });
        incrementSolved();
      } else if (bridgesToTargetMovie && targetMovie) {
        const winningChain: ChainStepNode[] = [
          ...chain,
          actorNode,
          {
            type: 'movie',
            id: puzzle.targetNode.id,
            label: puzzle.targetNode.label,
            sublabel: puzzle.targetNode.sublabel,
            wikiSlug: puzzle.targetNode.wikiSlug,
            thumbnailUrl: puzzle.targetNode.thumbnailUrl,
            guessNumber: nextAttempts
          }
        ];
        setChain(winningChain);
        sound.playSuccess();
        setGameState('WON');
        setFeedbackMsg({
          type: 'success',
          text: `✓ ${actor.name} starred in both ${currentMovie.title} and ${targetMovie.title} — Path Complete!`
        });
        incrementSolved();
      } else {
        setChain([...chain, actorNode]);
        sound.playStep();
        setFeedbackMsg({
          type: 'info',
          text: `✓ Guess #${nextAttempts}: ${actor.name} co-starred in ${currentMovie.title}. Now search for a movie featuring ${actor.name}!`
        });
      }
    } else {
      sound.playError();
      setFeedbackMsg({
        type: 'error',
        text: `✗ ${actor.name} was not in ${currentMovie.title} (Guess #${nextAttempts} · keep trying or Give Up to reveal path).`
      });
    }
  };

  const handleGiveUp = () => {
    if (gameState !== 'PLAYING') return;
    sound.playError();
    setGameState('LOST');
    setFeedbackMsg({
      type: 'error',
      text: `Gave up after ${attemptsUsed} ${attemptsUsed === 1 ? 'guess' : 'guesses'}. Shortest verified path (${
        puzzle.shortestPath.length - 1
      } steps) revealed below.`
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (autocompleteOptions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev + 1) % autocompleteOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) =>
        prev - 1 < 0 ? autocompleteOptions.length - 1 : prev - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = autocompleteOptions[activeSuggestionIdx] || autocompleteOptions[0];
      if (!chosen) return;
      if (expectedStepType === 'movie') {
        handleSelectMovie(chosen.id);
      } else {
        handleSelectActor(chosen.id);
      }
    }
  };

  const startHints = useMemo(() => {
    if (expectedStepType === 'movie') {
      const actor = ACTORS_MAP.get(currentTip.id);
      if (!actor) return [];
      return actor.movieIds
        .filter((id) => !usedNodeIds.has(id))
        .slice(0, 18)
        .map((id) => MOVIES_MAP.get(id)?.title)
        .filter(Boolean) as string[];
    } else {
      const movie = MOVIES_MAP.get(currentTip.id);
      if (!movie) return [];
      return movie.actorIds
        .filter((id) => !usedNodeIds.has(id))
        .slice(0, 18)
        .map((id) => ACTORS_MAP.get(id)?.name)
        .filter(Boolean) as string[];
    }
  }, [currentTip.id, expectedStepType, usedNodeIds, dbStats.version]);

  const targetHints = useMemo(() => {
    if (puzzle.targetNode.type === 'actor') {
      const actor = ACTORS_MAP.get(puzzle.targetNode.id);
      if (!actor) return [];
      return actor.movieIds
        .filter((id) => !usedNodeIds.has(id))
        .slice(0, 18)
        .map((id) => MOVIES_MAP.get(id)?.title)
        .filter(Boolean) as string[];
    } else {
      const movie = MOVIES_MAP.get(puzzle.targetNode.id);
      if (!movie) return [];
      return movie.actorIds
        .filter((id) => !usedNodeIds.has(id))
        .slice(0, 18)
        .map((id) => ACTORS_MAP.get(id)?.name)
        .filter(Boolean) as string[];
    }
  }, [puzzle.targetNode.id, puzzle.targetNode.type, usedNodeIds, dbStats.version]);

  const activeHintCount = (showStartHint ? 1 : 0) + (showTargetHint ? 1 : 0);
  const bothHintsActive = showStartHint && showTargetHint;
  const isAtStartNode = chain.length === 1;

  const severity = getSeverityTheme(attemptsUsed);
  const guessedMiddleNodes = chain
    .slice(1)
    .filter((node) => node.id !== puzzle.targetNode.id);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Top HUD */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="text-[11px] sm:text-xs text-slate-400">
            04 · CastChain · {dbStats.moviesCount.toLocaleString()} Films &{' '}
            {dbStats.actorsCount.toLocaleString()} Cast Members Indexed
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
            Six-Degrees Actor ↔ Movie Connection Chain
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-5">
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 sm:gap-4 text-[11px] sm:text-xs font-mono-tabular bg-slate-900/60 sm:bg-transparent p-2.5 sm:p-0 rounded-lg border border-white/5 sm:border-0">
            <div className={`px-2.5 py-1 rounded border ${severity.badgeBg}`}>
              {severity.label}
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-slate-700">·</span>
            <div>
              <span className="text-slate-500">SOLVED:</span>{' '}
              <span className="text-emerald-400 font-bold">{pathsSolved}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setShowHintPanel((prev) => !prev);
              }}
              disabled={gameState !== 'PLAYING'}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                showHintPanel || activeHintCount > 0
                  ? 'text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/40'
                  : 'text-slate-200 bg-slate-800/80 hover:bg-slate-700 border-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {showHintPanel
                  ? 'Hide Hints'
                  : activeHintCount > 0
                  ? `Hints (${activeHintCount}/2)`
                  : 'Hints'}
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

            {gameState === 'PLAYING' && (
              <button
                type="button"
                onClick={handleGiveUp}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg border border-rose-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
                <span>Give Up</span>
              </button>
            )}

            <button
              type="button"
              onClick={startNewPuzzle}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New Path</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode Selector Bar: Mix Order / Actor ↔ Actor / Actor → Movie / Movie → Actor */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-900/70 border border-white/10">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono-tabular text-slate-400 uppercase">Current Challenge:</span>
          <span className="font-semibold text-blue-400">{puzzle.modeLabel}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'mixed', label: 'Shuffle All Modes' },
              { id: 'actor_actor', label: 'Actor ↔ Actor' },
              { id: 'actor_movie', label: 'Actor → Movie' },
              { id: 'movie_actor', label: 'Movie → Actor' }
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setSelectedMode(m.id);
                launchPuzzleWithMode(m.id);
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono-tabular transition-colors cursor-pointer ${
                selectedMode === m.id
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 border border-white/10'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {showRules && (
        <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p className="font-semibold text-white mb-1">How CastChain Works</p>
          <p>
            Connect the starting <span className="text-white font-medium">Actor or Movie</span> to
            the target <span className="text-white font-medium">Actor or Movie</span> separated by
            ellipses (<span className="font-mono-tabular">...</span>). Every generated puzzle is
            guaranteed solvable in ≤ 6 guesses, and you can play unlimited paths back-to-back. Open{' '}
            <span className="text-amber-300 font-medium">Hints</span> anytime to view verified
            credits for the first/current item in the chain, the last item, or both.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-5 sm:gap-6">
          {/* =================================================================
              VISUAL CHAIN STAGE:
              Vertical stack on Mobile (< 640px) with downward arrows;
              Horizontal flow on Tablet/Desktop (sm: and up) with rightward arrows.
             ================================================================= */}
          <div className="p-4 sm:p-8 rounded-xl bg-[#0D111A] border border-white/10 flex flex-col gap-4 sm:gap-6">
            {attemptsUsed > 0 && (
              <div
                className={`px-3.5 py-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-mono-tabular ${severity.badgeBg}`}
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    GUESSES USED: <strong>{attemptsUsed}</strong> (TARGET PAR:{' '}
                    <strong>≤ {MAX_ATTEMPTS}</strong>)
                  </span>
                </div>
                <span className="font-bold">
                  {attemptsUsed <= MAX_ATTEMPTS
                    ? `${MAX_ATTEMPTS - attemptsUsed} TO PAR`
                    : `+${attemptsUsed - MAX_ATTEMPTS} OVER PAR`}
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-3 sm:gap-6 py-2 sm:py-4">
              {/* 1. Starting Endpoint Card with Actor Photograph / Movie Poster */}
              <div className="p-3 sm:p-3.5 rounded-xl bg-slate-900 border border-blue-500/50 flex flex-row sm:flex-col items-center text-left sm:text-center gap-3 sm:gap-2.5 w-full sm:w-44">
                <EntityMediaThumb
                  nameOrTitle={puzzle.startNode.label}
                  wikiSlug={puzzle.startNode.wikiSlug}
                  knownThumbUrl={puzzle.startNode.thumbnailUrl}
                  entityType={puzzle.startNode.type}
                  size="lg"
                />
                <div className="min-w-0 flex-1 sm:w-full">
                  <div className="text-[10px] font-mono-tabular text-blue-400 uppercase tracking-wider">
                    {puzzle.startNode.type === 'actor'
                      ? 'Start Actor'
                      : `Start Film (${puzzle.startNode.sublabel})`}
                  </div>
                  <div className="text-sm font-bold text-white leading-snug mt-0.5">
                    {puzzle.startNode.label}
                  </div>
                </div>
              </div>

              {/* 2. Inserted Guesses (Movie Posters & Actor Photographs) with Severity Arrows */}
              {guessedMiddleNodes.map((node, idx) => (
                <React.Fragment key={`${node.id}-${idx}`}>
                  {/* Severity Arrow (Down on mobile, Right on sm+) */}
                  <div className="flex sm:flex-col items-center justify-center gap-2 sm:gap-1">
                    <span
                      className={`text-[10px] font-mono-tabular font-bold px-2 py-0.5 rounded border ${severity.badgeBg}`}
                    >
                      Guess #{node.guessNumber || idx + 1}
                    </span>
                    <div className="hidden sm:flex items-center">
                      <div className={`w-6 sm:w-10 h-0.5 ${severity.lineBg}`} />
                      <ArrowRight className={`w-5 h-5 -ml-1 ${severity.arrowColor}`} />
                    </div>
                    <ArrowDown className={`sm:hidden w-4 h-4 ${severity.arrowColor}`} />
                  </div>

                  {/* Guessed Movie/Actor Card (Horizontal row on mobile, Vertical card on sm+) */}
                  <div
                    className={`p-2.5 sm:p-3 rounded-xl bg-slate-900/95 border ${severity.borderAccent} flex flex-row sm:flex-col items-center text-left sm:text-center gap-3 sm:gap-2 w-full sm:w-36`}
                  >
                    <EntityMediaThumb
                      nameOrTitle={node.label}
                      wikiSlug={node.wikiSlug}
                      knownThumbUrl={node.thumbnailUrl}
                      entityType={node.type}
                      size="md"
                    />
                    <div className="min-w-0 flex-1 sm:w-full">
                      <div className="text-[10px] font-mono-tabular text-slate-400 uppercase">
                        {node.type === 'movie' ? 'Film' : 'Actor'}
                      </div>
                      <div
                        className="text-xs sm:text-xs font-bold text-white truncate"
                        title={node.label}
                      >
                        {node.label}
                      </div>
                      {node.sublabel && (
                        <div className="text-[10px] font-mono-tabular text-slate-500 sm:hidden mt-0.5">
                          {node.sublabel}
                        </div>
                      )}
                    </div>
                  </div>
                </React.Fragment>
              ))}

              {/* 3. Ellipses (...) or Final Winning Arrow Before Target Endpoint */}
              {gameState === 'WON' ? (
                <div className="flex sm:flex-col items-center gap-2 sm:gap-1">
                  <span className="text-[10px] font-mono-tabular font-bold px-2 py-0.5 rounded border bg-emerald-500/20 border-emerald-500/50 text-emerald-300">
                    Connected!
                  </span>
                  <div className="hidden sm:flex items-center">
                    <div className="w-8 sm:w-12 h-0.5 bg-emerald-500" />
                    <ArrowRight className="w-5 h-5 -ml-1 text-emerald-400" />
                  </div>
                  <ArrowDown className="sm:hidden w-4 h-4 text-emerald-400" />
                </div>
              ) : (
                <div className="px-3 py-1 sm:py-2 flex flex-col items-center justify-center gap-0.5 sm:gap-1 select-none">
                  <span
                    className="text-2xl sm:text-4xl font-mono-tabular font-bold tracking-widest text-slate-400"
                    aria-label="Ellipses indicating unbridged connection"
                  >
                    ...
                  </span>
                  <span className="text-[10px] font-mono-tabular text-slate-500">
                    {guessedMiddleNodes.length === 0
                      ? 'Solvable in ≤ 6 guesses'
                      : `Guess #${attemptsUsed + 1} next`}
                  </span>
                </div>
              )}

              {/* 4. Target Endpoint Card (Target Actor Photo + Name OR Target Movie Poster + Title) */}
              <div
                className={`p-3 sm:p-3.5 rounded-xl bg-slate-900 border flex flex-row sm:flex-col items-center text-left sm:text-center gap-3 sm:gap-2.5 w-full sm:w-44 ${
                  gameState === 'WON' ? 'border-emerald-500' : 'border-amber-500/50'
                }`}
              >
                <EntityMediaThumb
                  nameOrTitle={puzzle.targetNode.label}
                  wikiSlug={puzzle.targetNode.wikiSlug}
                  knownThumbUrl={puzzle.targetNode.thumbnailUrl}
                  entityType={puzzle.targetNode.type}
                  size="lg"
                />
                <div className="min-w-0 flex-1 sm:w-full">
                  <div className="text-[10px] font-mono-tabular text-amber-400 uppercase">
                    {puzzle.targetNode.type === 'actor'
                      ? 'Target Actor'
                      : `Target Film (${puzzle.targetNode.sublabel})`}
                  </div>
                  <div className="text-sm font-bold text-white leading-snug mt-0.5">
                    {puzzle.targetNode.label}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {feedbackMsg && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
                feedbackMsg.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
                  : feedbackMsg.type === 'error'
                  ? 'bg-rose-500/15 border-rose-500/35 text-rose-200'
                  : 'bg-blue-500/15 border-blue-500/35 text-blue-200'
              }`}
            >
              {feedbackMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : feedbackMsg.type === 'error' ? (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
              )}
              <span>{feedbackMsg.text}</span>
            </div>
          )}

          {showHintPanel && gameState === 'PLAYING' && (
            <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900/90 border border-amber-500/30 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="font-semibold text-white">Verified Credits Hints</span>
                  <span className="text-slate-400 hidden sm:inline">
                    · Pick either end of the chain or both
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={showStartHint}
                    onClick={() => {
                      sound.playTap();
                      setShowStartHint((prev) => !prev);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      showStartHint
                        ? 'bg-blue-500/20 border-blue-400/60 text-blue-200'
                        : 'bg-slate-800/90 border-white/10 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {isAtStartNode ? 'First Item' : 'Current Step'}: {currentTip.label}
                  </button>

                  <button
                    type="button"
                    aria-pressed={showTargetHint}
                    onClick={() => {
                      sound.playTap();
                      setShowTargetHint((prev) => !prev);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      showTargetHint
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                        : 'bg-slate-800/90 border-white/10 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    Last Item: {puzzle.targetNode.label}
                  </button>

                  <button
                    type="button"
                    aria-pressed={bothHintsActive}
                    onClick={() => {
                      sound.playTap();
                      const next = !bothHintsActive;
                      setShowStartHint(next);
                      setShowTargetHint(next);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono-tabular font-semibold border transition-colors cursor-pointer ${
                      bothHintsActive
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-slate-800/90 border-white/10 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {bothHintsActive ? 'Hide Both' : 'Show Both'}
                  </button>
                </div>
              </div>

              {!showStartHint && !showTargetHint ? (
                <p className="text-xs text-slate-400">
                  Choose a hint above to reveal verified credits for{' '}
                  <span className="text-blue-300 font-medium">{currentTip.label}</span> (
                  {isAtStartNode ? 'first item' : 'current step'}),{' '}
                  <span className="text-amber-300 font-medium">{puzzle.targetNode.label}</span>{' '}
                  (last item), or both at once.
                </p>
              ) : (
                <div
                  className={`grid grid-cols-1 ${
                    bothHintsActive ? 'md:grid-cols-2' : ''
                  } gap-3`}
                >
                  {showStartHint && (
                    <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-xs flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-blue-300">
                          {isAtStartNode ? 'First Item Hint' : 'Current Step Hint'} ·{' '}
                          {currentTip.label}
                        </span>
                        <span className="text-[10px] font-mono-tabular uppercase text-blue-400/80 shrink-0">
                          {expectedStepType === 'movie' ? 'Films' : 'Cast'}
                        </span>
                      </div>
                      <p className="text-blue-100/90 leading-relaxed">
                        {startHints.length > 0
                          ? startHints.join(' · ')
                          : 'Search any movie or co-star via the search bar below.'}
                      </p>
                    </div>
                  )}

                  {showTargetHint && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-amber-300">
                          Last Item Hint · {puzzle.targetNode.label}
                        </span>
                        <span className="text-[10px] font-mono-tabular uppercase text-amber-400/80 shrink-0">
                          {puzzle.targetNode.type === 'actor' ? 'Films' : 'Cast'}
                        </span>
                      </div>
                      <p className="text-amber-100/90 leading-relaxed">
                        {targetHints.length > 0
                          ? targetHints.join(' · ')
                          : 'Search any movie or co-star via the search bar below.'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* =================================================================
              SIMPLE ALTERNATING AUTOCOMPLETE SEARCH BAR
             ================================================================= */}
          {gameState === 'PLAYING' ? (
            <div className="p-4 sm:p-6 rounded-xl bg-[#0D111A] border border-white/10 max-w-2xl mx-auto w-full flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-xs">
                <span className="font-mono-tabular text-blue-400 font-semibold uppercase">
                  Stage: Guess a {expectedStepType === 'movie' ? 'Movie' : 'Co-Star Actor'} (Guess #
                  {attemptsUsed + 1} · Par {MAX_ATTEMPTS})
                </span>
                <span className="text-[11px] sm:text-xs text-slate-400">
                  {isVerifyingLink
                    ? 'Verifying credits via Wikipedia API...'
                    : isSearchingOpenApi
                    ? 'Searching live catalog...'
                    : expectedStepType === 'movie'
                    ? `Must feature ${currentTip.label}`
                    : `Must have appeared in ${currentTip.label}`}
                </span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setActiveSuggestionIdx(0);
                  }}
                  onKeyDown={handleKeyDown}
                  disabled={isVerifyingLink}
                  autoComplete="off"
                  placeholder={
                    expectedStepType === 'movie'
                      ? `Search ${dbStats.moviesCount.toLocaleString()}+ movies featuring ${currentTip.label}...`
                      : `Search ${dbStats.actorsCount.toLocaleString()}+ actors from ${currentTip.label}...`
                  }
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-slate-900 border border-white/15 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
                />
              </div>

              {searchQuery.trim().length > 0 && (
                <div
                  role="listbox"
                  aria-label="Autocomplete suggestions"
                  className="flex flex-col gap-1 max-h-60 sm:max-h-64 overflow-y-auto rounded-lg bg-slate-950 border border-white/15 p-1.5"
                >
                  {autocompleteOptions.length > 0 ? (
                    expectedStepType === 'movie' ? (
                      (autocompleteOptions as MovieNode[]).map((m, idx) => {
                        const isHighlighted = idx === activeSuggestionIdx;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            role="option"
                            aria-selected={isHighlighted}
                            onClick={() => handleSelectMovie(m.id)}
                            onMouseEnter={() => setActiveSuggestionIdx(idx)}
                            className={`w-full px-3 sm:px-3.5 py-2.5 text-left rounded-md text-xs flex items-center justify-between gap-2 sm:gap-3 transition-colors cursor-pointer ${
                              isHighlighted
                                ? 'bg-blue-600 text-white font-semibold'
                                : 'text-slate-200 hover:bg-slate-900'
                            }`}
                          >
                            <span className="truncate font-bold">{m.title}</span>
                            <span
                              className={`font-mono-tabular whitespace-nowrap shrink-0 text-[11px] sm:text-xs ${
                                isHighlighted ? 'text-blue-100' : 'text-slate-400'
                              }`}
                            >
                              {m.isDynamic
                                ? `${m.year} · Live API`
                                : `${m.year} · ${m.actorIds.length} Cast`}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      (autocompleteOptions as ActorNode[]).map((a, idx) => {
                        const isHighlighted = idx === activeSuggestionIdx;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            role="option"
                            aria-selected={isHighlighted}
                            onClick={() => handleSelectActor(a.id)}
                            onMouseEnter={() => setActiveSuggestionIdx(idx)}
                            className={`w-full px-3 sm:px-3.5 py-2.5 text-left rounded-md text-xs flex items-center justify-between gap-2 sm:gap-3 transition-colors cursor-pointer ${
                              isHighlighted
                                ? 'bg-blue-600 text-white font-semibold'
                                : 'text-slate-200 hover:bg-slate-900'
                            }`}
                          >
                            <span className="truncate font-bold">{a.name}</span>
                            <span
                              className={`truncate max-w-[140px] sm:max-w-[260px] text-[11px] sm:text-xs ${
                                isHighlighted ? 'text-blue-100' : 'text-slate-400'
                              }`}
                            >
                              {a.knownFor}
                            </span>
                          </button>
                        );
                      })
                    )
                  ) : (
                    <div className="px-3 py-2.5 text-xs text-slate-400">
                      {isSearchingOpenApi
                        ? `Searching Wikipedia Open Catalog for "${searchQuery}"...`
                        : `No matching ${expectedStepType} found for "${searchQuery}".`}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 sm:p-6 rounded-xl bg-[#0D111A] border border-white/10 max-w-2xl mx-auto w-full flex flex-col gap-4">
              <div className="text-sm font-bold text-white">
                Verified Shortest Path Solution ({puzzle.degrees} Degrees)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {puzzle.shortestPath.map((node, i) => (
                  <React.Fragment key={`${node.id}-${i}`}>
                    <div className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs">
                      <span className="font-semibold text-white">{node.label}</span>
                      <span className="ml-2 text-[10px] text-slate-400 font-mono-tabular uppercase">
                        ({node.type})
                      </span>
                    </div>
                    {i < puzzle.shortestPath.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={startNewPuzzle}
                  className="flex-1 py-3 sm:py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Next Connection Path</span>
                </button>
              </div>
            </div>
          )}
        </div>
    </div>
  );
};
