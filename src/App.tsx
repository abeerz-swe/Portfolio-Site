import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  Gamepad2,
  Volume2,
  VolumeX,
  Grid,
  Flag,
  Compass,
  Film,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { RESUME_DATA, ArcadeGameId, GITHUB_REPO_URL } from './data/resumeData';
import { HomeView, LinksView } from './components/PortfolioSections';
import { sound } from './utils/sound';

const GameWordle = lazy(() =>
  import('./components/GameWordle').then((m) => ({ default: m.GameWordle }))
);
const GameFlagBlitz = lazy(() =>
  import('./components/GameFlagBlitz').then((m) => ({ default: m.GameFlagBlitz }))
);
const GameGeoOutline = lazy(() =>
  import('./components/GameGeoOutline').then((m) => ({ default: m.GameGeoOutline }))
);
const GameCastChain = lazy(() =>
  import('./components/GameCastChain').then((m) => ({ default: m.GameCastChain }))
);

type PageRoute = 'home' | 'games' | 'links';

interface GameTabMeta {
  id: ArcadeGameId;
  index: string;
  name: string;
  shortName: string;
  tagline: string;
  apiLabel: string;
  icon: React.ReactNode;
}

const GAME_TABS: GameTabMeta[] = [
  {
    id: 'wordle',
    index: '01',
    name: 'Wordle Unlimited',
    shortName: 'Wordle',
    tagline: 'Endless 5-letter puzzle',
    apiLabel: 'Datamuse + Free Dictionary API',
    icon: <Grid className="w-4 h-4 shrink-0" />
  },
  {
    id: 'flags',
    index: '02',
    name: 'Flag Blitz',
    shortName: 'Flag Blitz',
    tagline: 'Sudden-death high score run',
    apiLabel: 'REST Countries v3.1 + FlagCDN',
    icon: <Flag className="w-4 h-4 shrink-0" />
  },
  {
    id: 'silhouette',
    index: '03',
    name: 'GeoOutline',
    shortName: 'GeoOutline',
    tagline: 'Country silhouette + bearing',
    apiLabel: 'Mapsicon Cartographic SVGs',
    icon: <Compass className="w-4 h-4 shrink-0" />
  },
  {
    id: 'castchain',
    index: '04',
    name: 'CastChain (6°)',
    shortName: 'CastChain',
    tagline: 'Actor ↔ Movie chain (10/day)',
    apiLabel: '12,000+ Films + Wikipedia API',
    icon: <Film className="w-4 h-4 shrink-0" />
  }
];

// Brutalist Monograph Grid + Subtle Film Grain Background Layer
const MonographBackground: React.FC<{ faded?: boolean }> = ({ faded = false }) => (
  <div
    aria-hidden="true"
    className={`fixed inset-0 pointer-events-none z-0 overflow-hidden transition-opacity duration-500 ${
      faded ? 'opacity-45' : 'opacity-100'
    }`}
  >
    {/* Architectural Monograph Grid Lines */}
    <div
      className="absolute inset-0 bg-[size:40px_40px] sm:bg-[size:64px_64px]"
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px)
        `
      }}
    />

    {/* Subtle Radial Vignette */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(59, 130, 246, 0.08), rgba(5, 5, 5, 0.92) 75%)'
      }}
    />

    {/* Subtle SVG Film Grain Texture */}
    <svg className="absolute inset-0 w-full h-full opacity-[0.035]">
      <filter id="monographGrain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#monographGrain)" />
    </svg>
  </div>
);

export default function App() {
  const [hasEntered, setHasEntered] = useState<boolean>(false);
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [activeGame, setActiveGame] = useState<ArcadeGameId>('wordle');
  const [isMuted, setIsMuted] = useState<boolean>(() => sound.isMuted());

  const handleEnterPortfolio = () => {
    sound.playStep();
    setHasEntered(true);
    setActivePage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Allow pressing Enter on the Splash Screen to enter immediately
  useEffect(() => {
    if (hasEntered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleEnterPortfolio();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasEntered]);

  const navigateToPage = (page: PageRoute) => {
    sound.playTap();
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchGameFromHome = (gameId: ArcadeGameId) => {
    sound.playStep();
    setActiveGame(gameId);
    setActivePage('games');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleAudio = () => {
    const nextMuted = sound.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      sound.playTap();
    }
  };

  // ---------------------------------------------------------------------------
  // FADED ENTRY SPLASH SCREEN
  // ---------------------------------------------------------------------------
  if (!hasEntered) {
    return (
      <div className="min-h-[100dvh] bg-[#050505] text-[#F8FAFC] relative flex flex-col justify-between p-5 sm:p-10 lg:p-12 select-none overflow-x-hidden">
        <MonographBackground faded />

        {/* Top Monograph Index Line */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] sm:text-xs font-mono-tabular text-slate-400 border-b border-white/10 pb-3.5 sm:pb-4 text-center sm:text-left">
          <span>MONOGRAPH EDITION · PORTFOLIO & OPEN-API ARCADE</span>
          <span className="text-slate-500 sm:text-slate-400">AUSTIN, TX · USA</span>
        </div>

        {/* Center Faded Backdrop Content + Enter Button */}
        <div className="relative z-10 my-auto max-w-3xl mx-auto w-full py-10 sm:py-16 flex flex-col items-center text-center gap-5 sm:gap-6 px-2">
          <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400 tracking-widest uppercase">
            TEXAS A&M COMPUTER ENGINEERING · SKYGRID SOFTWARE ENGINEER II
          </div>

          <h1 className="font-display font-bold text-white tracking-tight leading-[1.05] text-4xl sm:text-6xl lg:text-7xl">
            {RESUME_DATA.name}
          </h1>

          <p className="text-sm sm:text-lg text-slate-300 max-w-xl leading-relaxed">
            Full-Stack Software Engineering, Cloud-Native Kubernetes Infrastructure, Autonomous
            Drone Systems & Unlimited Open-API Web Games.
          </p>

          <div className="pt-2 sm:pt-4 w-full sm:w-auto max-w-xs sm:max-w-none">
            <button
              type="button"
              onClick={handleEnterPortfolio}
              className="group w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-slate-950 hover:bg-blue-500 hover:text-white active:scale-[0.99] font-display font-bold text-sm tracking-wide transition-all inline-flex items-center justify-center gap-3 cursor-pointer shadow-xl whitespace-nowrap shrink-0"
            >
              <span>Enter Portfolio</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Bottom Monograph Coordinates */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] sm:text-xs font-mono-tabular text-slate-500 border-t border-white/10 pt-3.5 sm:pt-4 text-center sm:text-left">
          <span>BACKGROUND · SKILLS · 4 UNLIMITED GAME PROJECTS</span>
          <span className="hidden sm:inline">PRESS ENTER OR CLICK TO CONTINUE</span>
          <span className="sm:hidden">TAP ENTER PORTFOLIO TO CONTINUE</span>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MAIN PORTFOLIO & MULTI-PAGE WORKBENCH (HOME | GAMES | LINKS)
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-[100dvh] bg-[#050505] text-[#F8FAFC] relative flex flex-col selection:bg-blue-600 selection:text-white overflow-x-hidden">
      <MonographBackground />

      {/* STRICT 3-ZONE TOP BAR CONTRACT (Responsive for Mobile & Desktop) */}
      <header className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-md border-b border-white/15">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigateToPage('home')}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-white hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Abeer Zaidi
          </button>

          {/* Zone 2: Navigation links (Home, Games, Links) */}
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-3.5 sm:gap-8 text-xs sm:text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => navigateToPage('home')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'home'
                  ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateToPage('games')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'games'
                  ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Games
            </button>
            <button
              type="button"
              onClick={() => navigateToPage('links')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'links'
                  ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Links
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            {activePage !== 'games' ? (
              <button
                type="button"
                onClick={() => navigateToPage('games')}
                className="px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Play Games</span>
                <span className="sm:hidden">Arcade</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateToPage('home')}
                className="px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold text-slate-200 bg-[#11151E] hover:bg-slate-800 border border-white/15 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Back to Resume</span>
                <span className="sm:hidden">Resume</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ACTIVE VIEW CONTENT */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8">
        {activePage === 'home' && <HomeView onPlayGame={launchGameFromHome} />}

        {activePage === 'games' && (
          <div className="py-6 sm:py-12 flex flex-col gap-5 sm:gap-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 pb-5 sm:pb-6 border-b border-white/15">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400 mb-1">
                    INTERACTIVE ARCADE WORKBENCH · 4 OPEN-API GAMES
                  </div>
                  <h1 className="text-xl sm:text-3xl font-bold text-white tracking-tight">
                    Unlimited Daily-Style Web Games
                  </h1>
                </div>

                {/* Mobile Audio Toggle aligned top-right */}
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="lg:hidden px-3 py-2 rounded-lg bg-[#0A0C10] hover:bg-slate-900 border border-white/15 text-xs font-medium text-slate-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Toggle Web Audio API synthesized sound effects"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                      <span>Muted</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Audio</span>
                    </>
                  )}
                </button>
              </div>

              {/* Game Selector Bar (2x2 Grid on Mobile, Inline Tabs on Tablet/Desktop) + Desktop Audio Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
                <div
                  role="tablist"
                  aria-label="Select Arcade Game"
                  className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#0A0C10] border border-white/15 w-full lg:w-auto"
                >
                  {GAME_TABS.map((tab) => {
                    const active = activeGame === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => {
                          sound.playTap();
                          setActiveGame(tab.id);
                        }}
                        className={`px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center sm:justify-start gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white hover:bg-slate-900'
                        }`}
                      >
                        {tab.icon}
                        <span className="hidden sm:inline">{tab.name}</span>
                        <span className="sm:hidden">{tab.shortName}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="hidden lg:inline-flex px-3.5 py-2.5 rounded-xl bg-[#0A0C10] hover:bg-slate-900 border border-white/15 text-xs font-medium text-slate-300 items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Toggle Web Audio API synthesized sound effects"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-4 h-4 text-slate-500" />
                      <span>Audio Off</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                      <span>Audio On</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Active Game Stage */}
            <div className="p-3.5 sm:p-6 lg:p-8 rounded-2xl border border-white/15 bg-[#0A0C10]">
              <Suspense
                fallback={
                  <div className="py-16 text-center text-xs font-mono-tabular text-slate-400">
                    Loading game module...
                  </div>
                }
              >
                {activeGame === 'wordle' && <GameWordle />}
                {activeGame === 'flags' && <GameFlagBlitz />}
                {activeGame === 'silhouette' && <GameGeoOutline />}
                {activeGame === 'castchain' && <GameCastChain />}
              </Suspense>
            </div>
          </div>
        )}

        {activePage === 'links' && <LinksView />}
      </main>

      {/* CLEAN FOOTER */}
      <footer className="relative z-10 border-t border-white/15 bg-[#050505] py-6 sm:py-8 mt-12 sm:mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-mono-tabular text-center sm:text-left">
          <div>
            <span className="font-semibold text-white">{RESUME_DATA.name}</span> · Full Stack
            Software Engineer · {RESUME_DATA.location}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setHasEntered(false)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Splash Screen
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => navigateToPage('home')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => navigateToPage('games')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Games
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => navigateToPage('links')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Links
            </button>
            <span>·</span>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub Repo
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
