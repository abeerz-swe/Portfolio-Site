import React, { useState } from 'react';
import {
  RESUME_DATA,
  GameProjectItem,
  ArcadeGameId,
  GITHUB_PROFILE_URL,
  GITHUB_DISPLAY_HANDLE,
  GITHUB_REPO_URL,
  GITHUB_REPO_DISPLAY,
  LINKEDIN_PROFILE_URL,
  LINKEDIN_DISPLAY_HANDLE
} from '../data/resumeData';
import {
  Play,
  Info,
  GraduationCap,
  Briefcase,
  Code2,
  X,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Copy,
  Check,
  Sparkles,
  Cpu
} from 'lucide-react';

// Custom Brutalist Monograph Vector Artwork for each of the 4 Square Game Tiles
const GameTileVectorArt: React.FC<{ gameId: ArcadeGameId }> = ({ gameId }) => {
  if (gameId === 'wordle') {
    return (
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full select-none"
        aria-hidden="true"
      >
        <g transform="translate(35, 35)">
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => {
              const isGreen =
                (row === 0 && col === 0) ||
                (row === 2 && col === 1) ||
                (row === 2 && col === 2);
              const isAmber = (row === 0 && col === 2) || (row === 1 && col === 1);
              const fill = isGreen
                ? 'rgba(16, 185, 129, 0.28)'
                : isAmber
                ? 'rgba(245, 158, 11, 0.28)'
                : 'rgba(255, 255, 255, 0.04)';
              const stroke = isGreen
                ? '#10B981'
                : isAmber
                ? '#F59E0B'
                : 'rgba(255, 255, 255, 0.18)';
              const letters = [
                ['S', 'T', 'A'],
                ['C', 'L', 'O'],
                ['D', 'R', 'E']
              ];
              return (
                <g key={`${row}-${col}`} transform={`translate(${col * 45}, ${row * 45})`}>
                  <rect
                    width="38"
                    height="38"
                    rx="4"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.5"
                  />
                  <text
                    x="19"
                    y="25"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="16"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {letters[row][col]}
                  </text>
                </g>
              );
            })
          )}
        </g>
      </svg>
    );
  }

  if (gameId === 'flags') {
    return (
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full select-none"
        aria-hidden="true"
      >
        <rect
          x="32"
          y="48"
          width="136"
          height="92"
          rx="4"
          fill="#0D111A"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.5"
        />
        <line
          x1="32"
          y1="78"
          x2="168"
          y2="78"
          stroke="rgba(59,130,246,0.5)"
          strokeWidth="1.5"
        />
        <line
          x1="32"
          y1="110"
          x2="168"
          y2="110"
          stroke="rgba(245,158,11,0.5)"
          strokeWidth="1.5"
        />
        <circle
          cx="100"
          cy="94"
          r="18"
          fill="rgba(59,130,246,0.2)"
          stroke="#60A5FA"
          strokeWidth="1.5"
        />
        <text
          x="100"
          y="164"
          textAnchor="middle"
          fill="#94A3B8"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          STREAK HIGH SCORE
        </text>
      </svg>
    );
  }

  if (gameId === 'silhouette') {
    return (
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full select-none"
        aria-hidden="true"
      >
        <circle
          cx="100"
          cy="100"
          r="64"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeDasharray="4 4"
        />
        <line x1="100" y1="26" x2="100" y2="174" stroke="rgba(59,130,246,0.2)" />
        <line x1="26" y1="100" x2="174" y2="100" stroke="rgba(59,130,246,0.2)" />
        <path
          d="M 74 44 L 116 38 L 138 66 L 128 112 L 106 154 L 84 148 L 66 106 L 58 68 Z"
          fill="rgba(59, 130, 246, 0.24)"
          stroke="#60A5FA"
          strokeWidth="2"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full h-full select-none"
      aria-hidden="true"
    >
      <line
        x1="56"
        y1="62"
        x2="144"
        y2="100"
        stroke="#3B82F6"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <line
        x1="144"
        y1="100"
        x2="64"
        y2="142"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <circle cx="56" cy="62" r="20" fill="#0D111A" stroke="#3B82F6" strokeWidth="2" />
      <text x="56" y="65" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontFamily="JetBrains Mono">
        ACTOR
      </text>
      <rect
        x="120"
        y="82"
        width="48"
        height="36"
        rx="6"
        fill="#0D111A"
        stroke="#F59E0B"
        strokeWidth="2"
      />
      <text x="144" y="103" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontFamily="JetBrains Mono">
        MOVIE
      </text>
      <circle cx="64" cy="142" r="20" fill="#0D111A" stroke="#10B981" strokeWidth="2" />
      <text x="64" y="145" textAnchor="middle" fill="#10B981" fontSize="8" fontFamily="JetBrains Mono">
        6 DEG
      </text>
    </svg>
  );
};

export const HomeView: React.FC<{
  onPlayGame: (gameId: ArcadeGameId) => void;
}> = ({ onPlayGame }) => {
  const [selectedGameDetail, setSelectedGameDetail] = useState<GameProjectItem | null>(null);

  return (
    <div className="flex flex-col gap-12 sm:gap-20 py-6 sm:py-12">
      {/* INTRO MONOGRAPH BANNER */}
      <section className="rounded-2xl sm:rounded-none border border-white/15 bg-[#0A0C10] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 sm:p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-white/15 flex flex-col justify-between gap-4 sm:gap-6">
            <div>
              <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400 tracking-wider mb-2 sm:mb-3">
                00 · PORTFOLIO MONOGRAPH · AUSTIN, TX
              </div>
              <h1 className="font-display font-bold text-white tracking-tight leading-[1.08] text-3xl sm:text-4xl lg:text-5xl">
                {RESUME_DATA.name}
              </h1>
              <div className="text-base sm:text-lg font-medium text-slate-300 mt-1.5 sm:mt-2">
                {RESUME_DATA.title}
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {RESUME_DATA.summary}
            </p>
          </div>

          <div className="lg:col-span-4 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-6 bg-[#07090E]">
            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="text-xs font-mono-tabular text-slate-400">
                INDEX OF SECTIONS
              </div>
              <nav
                aria-label="Page sections"
                className="flex flex-col gap-2 text-xs sm:text-sm font-mono-tabular"
              >
                <a
                  href="#background"
                  className="text-slate-300 hover:text-blue-400 transition-colors flex items-center justify-between py-1.5 border-b border-white/10"
                >
                  <span>01. Background (University & Work)</span>
                  <span>↓</span>
                </a>
                <a
                  href="#skills"
                  className="text-slate-300 hover:text-blue-400 transition-colors flex items-center justify-between py-1.5 border-b border-white/10"
                >
                  <span>02. Technical Skills</span>
                  <span>↓</span>
                </a>
                <a
                  href="#projects"
                  className="text-slate-300 hover:text-blue-400 transition-colors flex items-center justify-between py-1.5 border-b border-white/10"
                >
                  <span>03. Game Projects (4 Square Tiles)</span>
                  <span>↓</span>
                </a>
              </nav>
            </div>

            <div className="text-xs font-mono-tabular text-slate-400">
              <span>{RESUME_DATA.location}</span>
              <span className="mx-2">·</span>
              <span>Texas A&M Computer Engineering</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 01: BACKGROUND (UNIVERSITY & WORK EXPERIENCE) */}
      <section id="background" className="scroll-mt-20 flex flex-col gap-6 sm:gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 pb-4 sm:pb-5 border-b border-white/15">
          <div>
            <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400 mb-1">
              01 · ACADEMIC & PROFESSIONAL BACKGROUND
            </div>
            <h2 className="text-xl sm:text-3xl font-bold text-white tracking-tight">
              University Education & Work Experience
            </h2>
          </div>
          <div className="text-xs font-mono-tabular text-slate-400">
            2017 – PRESENT · TEXAS & PAKISTAN
          </div>
        </div>

        {/* University Card: Texas A&M University */}
        <div className="rounded-xl sm:rounded-none border border-white/15 bg-[#0A0C10] p-5 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-white/10">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] sm:text-xs font-mono-tabular text-amber-400">
                  UNIVERSITY EDUCATION
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  {RESUME_DATA.education.institution}
                </h3>
                <div className="text-xs sm:text-sm text-slate-200 font-medium mt-0.5">
                  {RESUME_DATA.education.degree}
                </div>
              </div>
            </div>

            <div className="text-xs font-mono-tabular text-slate-300 md:text-right pl-13 md:pl-0">
              <div>{RESUME_DATA.education.period}</div>
              <div className="text-slate-400 mt-0.5 sm:mt-1">{RESUME_DATA.education.location}</div>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mt-4 leading-relaxed">
            {RESUME_DATA.education.highlights}
          </p>
        </div>

        {/* Work Experience Timeline */}
        <div className="grid grid-cols-1 gap-4 sm:gap-6">
          {RESUME_DATA.experience.map((exp, idx) => (
            <div
              key={exp.id}
              className="rounded-xl sm:rounded-none border border-white/15 bg-[#0A0C10] p-5 sm:p-8 flex flex-col gap-4 sm:gap-5"
            >
              <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 pb-4 border-b border-white/10">
                <div className="flex items-start gap-3 sm:gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400">
                      0{idx + 1} · WORK EXPERIENCE · {exp.company.toUpperCase()}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                      {exp.role} — <span className="text-slate-300">{exp.company}</span>
                    </h3>
                    <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>{exp.location}</span>
                      <span>·</span>
                      <span>{exp.metrics}</span>
                    </div>
                  </div>
                </div>

                <div className="text-xs font-mono-tabular text-slate-300 pl-12 md:pl-0 whitespace-nowrap shrink-0">
                  {exp.period}
                </div>
              </div>

              <ul className="flex flex-col gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {exp.highlights.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5 sm:gap-3">
                    <span className="font-mono-tabular text-xs text-blue-400 mt-0.5 shrink-0">
                      0{bIdx + 1}.
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Key Career Engineering Highlights Strip */}
        <div className="rounded-xl sm:rounded-none overflow-hidden grid grid-cols-1 md:grid-cols-3 border border-white/15 bg-[#0A0C10] divide-y md:divide-y-0 md:divide-x divide-white/15">
          {RESUME_DATA.keyEngineeringHighlights.map((item, i) => (
            <div key={item.title} className="p-5 sm:p-6 flex flex-col gap-2">
              <div className="text-xs font-mono-tabular text-emerald-400">
                KEY SYSTEM 0{i + 1}
              </div>
              <h4 className="text-sm sm:text-base font-bold text-white">{item.title}</h4>
              <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 02: SKILLS */}
      <section id="skills" className="scroll-mt-20 flex flex-col gap-6 sm:gap-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2 lg:gap-6 pb-4 sm:pb-5 border-b border-white/15">
          <div>
            <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400 mb-1">
              02 · TECHNICAL CAPABILITIES
            </div>
            <h2 className="text-xl sm:text-3xl font-bold text-white tracking-tight">
              Languages, Frameworks & Cloud-Native DevOps
            </h2>
          </div>
          <div className="text-xs font-mono-tabular text-slate-400 shrink-0 lg:text-right">
            FULL-STACK & INFRASTRUCTURE MATRIX
          </div>
        </div>

        <div className="rounded-xl sm:rounded-none overflow-hidden grid grid-cols-1 md:grid-cols-3 border border-white/15 bg-[#0A0C10] divide-y md:divide-y-0 md:divide-x divide-white/15">
          {RESUME_DATA.skills.map((skillGroup) => (
            <div
              key={skillGroup.category}
              className="min-w-0 overflow-hidden p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular text-blue-400 mb-3 sm:mb-4">
                  <span>CATEGORY {skillGroup.index}</span>
                  <Code2 className="w-4 h-4 shrink-0" />
                </div>
                <h3 className="text-lg lg:text-xl font-bold text-white leading-snug mb-3 sm:mb-4 md:min-h-[3.25rem] xl:min-h-0">
                  {skillGroup.category}
                </h3>
                {/* Clean unboxed typographic list per Zero-Pill Discipline */}
                <ul className="flex flex-wrap items-baseline gap-x-2 gap-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {skillGroup.items.map((item, idx) => (
                    <li key={item} className="inline-flex items-baseline gap-2 max-w-full">
                      <span className="font-medium text-white min-w-0 break-words">{item}</span>
                      {idx < skillGroup.items.length - 1 && (
                        <span aria-hidden="true" className="text-slate-400 select-none shrink-0">
                          ·
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 sm:pt-4 border-t border-white/10 text-xs font-mono-tabular text-slate-500">
                {skillGroup.items.length} VERIFIED TECHNOLOGIES
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 03: PROJECTS (4 SQUARE TILES WITH HOVER ON DESKTOP + DIRECT ACTION BAR ON MOBILE) */}
      <section id="projects" className="scroll-mt-20 flex flex-col gap-6 sm:gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 pb-4 sm:pb-5 border-b border-white/15">
          <div>
            <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400 mb-1">
              03 · INTERACTIVE GAME PROJECTS
            </div>
            <h2 className="text-xl sm:text-3xl font-bold text-white tracking-tight">
              Web Games
            </h2>
          </div>
          <div className="text-xs font-mono-tabular text-slate-400">
            <span className="hidden sm:inline">HOVER A SQUARE TILE TO PLAY OR VIEW DETAILS</span>
            <span className="sm:hidden">TAP PLAY OR DETAILS ON ANY PROJECT</span>
          </div>
        </div>

        {/* 4 Square Tiles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {RESUME_DATA.gameProjects.map((project) => (
            <div
              key={project.id}
              tabIndex={0}
              className="group relative sm:aspect-square rounded-xl sm:rounded-none border border-white/15 bg-[#0A0C10] overflow-hidden flex flex-col justify-between p-5 sm:p-6 select-none focus:outline-none focus:border-blue-500"
            >
              {/* Tile Top Metadata */}
              <div className="relative z-10 flex items-center justify-between text-xs font-mono-tabular">
                <span className="text-blue-400 font-bold">PROJECT {project.index}</span>
              </div>

              {/* Center Vector Artwork */}
              <div className="relative z-0 my-4 sm:my-auto w-28 h-28 sm:w-36 sm:h-36 mx-auto opacity-90 group-hover:scale-105 transition-transform duration-200">
                <GameTileVectorArt gameId={project.id} />
              </div>

              {/* Tile Bottom Title + Mobile-Visible Action Buttons */}
              <div className="relative z-10 flex flex-col gap-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{project.subtitle}</p>
                </div>

                {/* Mobile Direct Action Buttons (< 640px touch devices) */}
                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10 sm:hidden">
                  <button
                    type="button"
                    onClick={() => onPlayGame(project.id)}
                    className="py-2.5 px-3 rounded-lg bg-blue-600 active:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedGameDetail(project)}
                    className="py-2.5 px-3 rounded-lg bg-slate-800 active:bg-slate-700 border border-white/15 text-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Details</span>
                  </button>
                </div>
              </div>

              {/* Desktop/Tablet Hover & Focus Overlay with PLAY and DETAILS Buttons */}
              <div className="hidden sm:flex absolute inset-0 z-20 bg-[#050505]/94 backdrop-blur-sm opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 p-6 flex-col justify-between">
                <div>
                  <div className="text-xs font-mono-tabular text-amber-400">
                    {project.index} · {project.title.toUpperCase()}
                  </div>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed line-clamp-4">
                    {project.whyBuilt}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => onPlayGame(project.id)}
                    className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Play
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedGameDetail(project)}
                    className="w-full py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-100 font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PROJECT DETAILS POPUP MODAL ("HOW & WHY IT WAS BUILT") */}
      {selectedGameDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedGameDetail(null)}
        >
          <div
            className="w-full max-w-2xl rounded-t-2xl sm:rounded-xl border-t sm:border border-white/20 bg-[#0A0C10] p-5 sm:p-8 flex flex-col gap-5 sm:gap-6 shadow-2xl max-h-[88dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/15">
              <div>
                <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400">
                  PROJECT {selectedGameDetail.index} SPECIFICATION · INSPIRED BY{' '}
                  {selectedGameDetail.inspiredBy.toUpperCase()}
                </div>
                <h3 className="text-lg sm:text-2xl font-bold text-white mt-1">
                  {selectedGameDetail.title} — {selectedGameDetail.subtitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGameDetail(null)}
                aria-label="Close project details modal"
                className="w-9 h-9 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 flex items-center justify-center text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* WHY IT WAS BUILT */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#11151E] border border-white/10 flex flex-col gap-2">
              <div className="text-xs font-mono-tabular font-semibold text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>WHY I BUILT THIS GAME</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {selectedGameDetail.whyBuilt}
              </p>
            </div>

            {/* HOW IT WAS BUILT */}
            <div className="flex flex-col gap-3">
              <div className="text-xs font-mono-tabular font-semibold text-emerald-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 shrink-0" />
                <span>HOW IT WAS BUILT (ARCHITECTURE & OPEN APIS)</span>
              </div>
              <ul className="flex flex-col gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {selectedGameDetail.howBuilt.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 sm:gap-3">
                    <span className="font-mono-tabular text-xs text-blue-400 mt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Open APIs & Tech Stack Metadata */}
            <div className="pt-4 border-t border-white/15 flex flex-col gap-2 text-xs text-slate-400 font-mono-tabular">
              <div>
                <span className="text-slate-500">OPEN APIS:</span>{' '}
                <span className="text-slate-200">{selectedGameDetail.apisUsed.join(' · ')}</span>
              </div>
              <div>
                <span className="text-slate-500">STACK:</span>{' '}
                <span className="text-slate-200">{selectedGameDetail.techStack.join(' · ')}</span>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedGameDetail(null)}
                className="w-full sm:w-auto px-4 py-3 sm:py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs font-semibold text-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const gameId = selectedGameDetail.id;
                  setSelectedGameDetail(null);
                  onPlayGame(gameId);
                }}
                className="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play {selectedGameDetail.title} Now</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// DEDICATED LINKS PAGE VIEW
export const LinksView: React.FC = () => {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | 'github' | null>(null);

  const copyValue = (val: string, field: 'email' | 'phone' | 'github') => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="py-6 sm:py-12 flex flex-col gap-6 sm:gap-10 max-w-4xl mx-auto">
      <div className="pb-5 sm:pb-6 border-b border-white/15">
        <div className="text-[11px] sm:text-xs font-mono-tabular text-blue-400 mb-1.5 sm:mb-2">
          DIRECTORY · PROFILES & DIRECT CHANNELS
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
          Links & Social Profiles
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1.5 sm:mt-2">
          Connect with {RESUME_DATA.name} via LinkedIn, GitHub, email, or phone.
        </p>
      </div>

      {/* Primary Profile Cards: LinkedIn & GitHub */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* LinkedIn Card */}
        <div className="rounded-xl sm:rounded-none border border-white/15 bg-[#0A0C10] p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
          <div>
            <div className="text-xs font-mono-tabular text-blue-400 mb-1.5 sm:mb-2">
              01 · PROFESSIONAL NETWORK
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">LinkedIn</h2>
            <p className="text-xs font-mono-tabular text-slate-300 mt-1 break-all">
              {LINKEDIN_DISPLAY_HANDLE}
            </p>
            <p className="text-xs sm:text-sm text-slate-400 mt-3 sm:mt-4 leading-relaxed">
              Full career timeline at SkyGrid and CapVenture, Texas A&M Computer Engineering
              network, and professional endorsements.
            </p>
          </div>

          <a
            href={LINKEDIN_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Open LinkedIn Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* GitHub Profile & Portfolio Repository Card */}
        <div className="rounded-xl sm:rounded-none border border-white/15 bg-[#0A0C10] p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
          <div>
            <div className="text-xs font-mono-tabular text-amber-400 mb-1.5 sm:mb-2">
              02 · SOURCE CODE & REPOSITORIES
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">GitHub</h2>
            <p className="text-xs font-mono-tabular text-slate-300 mt-1 break-all">
              {GITHUB_DISPLAY_HANDLE}
            </p>
            <p className="text-xs sm:text-sm text-slate-400 mt-3 sm:mt-4 leading-relaxed">
              Open-source repositories, full-stack TypeScript and Python projects, cloud-native
              Kubernetes tooling, and the source code for this portfolio at{' '}
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:text-amber-200 font-mono-tabular underline underline-offset-2 break-all"
              >
                {GITHUB_REPO_DISPLAY}
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Visit GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Portfolio Repo</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => copyValue(GITHUB_PROFILE_URL, 'github')}
              className="w-full sm:w-auto py-3 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedField === 'github' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy URL</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Direct Contact Strip: Email, Phone, Location */}
      <div className="rounded-xl sm:rounded-none overflow-hidden grid grid-cols-1 md:grid-cols-3 border border-white/15 bg-[#0A0C10] divide-y md:divide-y-0 md:divide-x divide-white/15">
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tabular text-slate-400 flex items-center gap-2 mb-1">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>EMAIL ADDRESS</span>
            </div>
            <div className="text-sm font-mono-tabular font-semibold text-white break-all">
              {RESUME_DATA.email}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`mailto:${RESUME_DATA.email}`}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              Send Email →
            </a>
            <span className="text-slate-600">·</span>
            <button
              type="button"
              onClick={() => copyValue(RESUME_DATA.email, 'email')}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              {copiedField === 'email' ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tabular text-slate-400 flex items-center gap-2 mb-1">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>PHONE</span>
            </div>
            <div className="text-sm font-mono-tabular font-semibold text-white">
              {RESUME_DATA.phone}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`tel:${RESUME_DATA.phone}`}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Call Direct →
            </a>
            <span className="text-slate-600">·</span>
            <button
              type="button"
              onClick={() => copyValue(RESUME_DATA.phone, 'phone')}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              {copiedField === 'phone' ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tabular text-slate-400 flex items-center gap-2 mb-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>LOCATION</span>
            </div>
            <div className="text-sm font-semibold text-white">{RESUME_DATA.location}</div>
          </div>
          <div className="text-xs text-slate-400 font-mono-tabular">
            Central Time (CT · UTC-6)
          </div>
        </div>
      </div>
    </div>
  );
};
