/// <reference path="../../vite-env.d.ts" />
import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import bngDesk from '@/public/bng-desk-1.webp';
// pre-aligned into bng-desk's frame (scratchpad bake.ps1) so no CSS nudge is needed
import colorDesk from '@/public/color-desk-aligned.webp';

const STATS = [
  'UNDER INVESTIGATION',
  'SEEKING CO-OP // WINTER 2028',
];

const GREETING = 'Hey, ';
const IM = "I'm ";
const NAME = 'Michelle Dominic';
const PREFIX = GREETING + IM;
const GLYPHS = '✦⬡∞#%&@$*<>/§+=?';
const TICK_MS = 55;
const TICKS_PER_LETTER = 3; // how long each name letter scrambles before it settles

// "Hey, I'm " types in, then the name scrambles through glyphs and settles letter by letter
function ScrambleName() {
  const total = PREFIX.length + NAME.length * TICKS_PER_LETTER + 4;
  const [tick, setTick] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? total : 0,
  );

  useEffect(() => {
    if (tick >= total) return undefined;
    const id = setTimeout(() => setTick((t) => t + 1), TICK_MS);
    return () => clearTimeout(id);
  }, [tick, total]);

  const nameTick = tick - PREFIX.length;
  const settled = Math.max(0, Math.floor(nameTick / TICKS_PER_LETTER));
  const imEnd = PREFIX.length;

  // every final letter is always in the flow (invisible until reached) so the layout never shifts;
  // scramble glyphs are absolutely overlaid on their slot
  const chars = [...(PREFIX + NAME)].map((ch, i) => {
    const color = i >= GREETING.length && i < imEnd ? 'text-cyan-signal' : undefined;
    if (i < PREFIX.length) {
      return <span key={i} className={i < tick ? color : 'invisible'}>{ch}</span>;
    }
    const n = i - PREFIX.length;
    if (n < settled || ch === ' ') return <span key={i} className={n > nameTick ? 'invisible' : undefined}>{ch}</span>;
    if (n > nameTick) return <span key={i} className="invisible">{ch}</span>;
    // ponytail: Math.random per render; fine at ~18fps for 16 chars
    const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    return (
      <span key={i} className="relative">
        <span className="invisible">{ch}</span>
        <span className="absolute left-0 top-0 text-cyan-signal not-italic">{glyph}</span>
      </span>
    );
  });

  // blinking cursor glued (nowrap) to the last revealed char so it can't open a line break mid-word
  const pos = tick < PREFIX.length ? tick : Math.min(PREFIX.length + nameTick + 1, chars.length);
  const cursor = (
    <span className="inline-block w-0 animate-pulse text-cyan-signal not-italic font-light">|</span>
  );
  const withCursor = pos === 0
    ? [<span key="c" className="whitespace-nowrap">{cursor}</span>, ...chars]
    : [
        ...chars.slice(0, pos - 1),
        <span key="c" className="whitespace-nowrap">{chars[pos - 1]}{cursor}</span>,
        ...chars.slice(pos),
      ];

  return (
    <span>
      <span className="sr-only">{PREFIX + NAME}</span>
      <span aria-hidden="true">{withCursor}</span>
    </span>
  );
}

export default function Hero() {
  return (
    <section id="dossier" className="relative min-h-screen overflow-hidden bg-ink">
      {/* Split backdrop: ink left, crimson right */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(100deg, #0A0A0C 49.85%, #C41E3A 50.15%)' }}
      />
      <div className="absolute inset-0 ink-grain opacity-50" />

      {/* Pin top-right */}
      <div className="absolute top-6 right-6 z-20 w-3.5 h-3.5 rounded-full bg-[#8f1128] border-2 border-ink shadow-lg" />

      {/* Crime scene tape across the red side */}
      <div
        className="hidden md:block absolute -right-16 top-44 z-10 rotate-[14deg] bg-[#a0132c] text-ink font-body font-extrabold text-xs lg:text-sm tracking-[0.25em] whitespace-nowrap px-12 py-2 border-y-2 border-ink/60 shadow-lg"
      >
        CRIME SCENE // CODE LINE DO NOT CROSS
      </div>

      {/* STATS left */}
      <div className="hidden lg:block absolute left-8 xl:left-16 top-1/2 z-10 max-w-[240px]">
        <div className="inline-block font-body font-extrabold text-vellum text-2xl tracking-widest border-b-2 border-vellum pb-1">
          STATS
        </div>
        <ul className="mt-4 space-y-2">
          {STATS.map((s) => (
            <li key={s} className="flex items-start gap-2 font-body font-extrabold text-vellum text-sm tracking-wider">
              <span className="text-crimson">✗</span>
              {s}
            </li>
          ))}
        </ul>
        {/* hand-drawn arrow toward the desk */}
        <svg viewBox="0 0 100 60" className="mt-3 ml-10 w-24 h-14" fill="none">
          <path
            d="M6 8 C 14 42, 48 54, 88 42"
            stroke="#E4DCD3"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M76 34 L90 42 L74 50"
            stroke="#E4DCD3"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-20 md:pt-24 pb-16 text-center">
        {/* Name + role, one line */}
        <h1 className="font-heading text-vellum leading-tight text-3xl sm:text-4xl md:text-5xl lg:text-6xl">
          <ScrambleName />
        </h1>
        <p className="mt-3 font-body font-extrabold text-vellum/80 text-base md:text-xl tracking-[0.15em]">
          COMPUTER ENGINEERING 
        </p>
        <p className="mt-3 font-body font-extrabold text-vellum/80 text-base md:text-xl tracking-[0.15em]">
          SOFTWARE • EMBEDDED • PRODUCT
        </p>
        {/* Light & desk — lamp cone sways over the desk, revealing the color desk only where it lands */}
        {/* width follows viewport height so hero + CTAs fit one screen: ~30rem of text/lamp/buttons, desk is 800/1307 tall */}
        <div
          className="relative mx-auto my-4 md:my-6 pointer-events-none"
          style={{ width: 'min(88vw, clamp(15rem, (100svh - 30rem) * 1.63, 44rem))' }}
        >
          <div className="w-0.5 h-6 bg-vellum/70 mx-auto" />
          <div
            className="relative z-10 w-9 h-4 mx-auto shadow-md"
            style={{ clipPath: 'polygon(32% 0%, 68% 0%, 100% 100%, 0% 100%)', background: '#8a8a86' }}
          />
          {/* beam space between shade and desk — keep in sync with the -4.25rem counter-origin below */}
          <div className="h-16" />
          <div className="relative w-full aspect-[1307/800]">
            <img
              src={bngDesk}
              fetchpriority="high"
              alt="Desk in the dark"
              className="absolute inset-0 w-full h-full object-fill"
            />
          </div>
          {/* swaying cone: spans shade to 0.75rem past desk-bottom (keep -bottom-3 / bottom-3 in sync), clipped to a triangle, rotates about its apex */}
          <div
            className="absolute inset-x-0 top-9 -bottom-3 lamp-sway"
            style={{
              // apex in rem, not %: must stay narrower than the fixed-size shade (w-9) at every desk width
              clipPath: 'polygon(calc(50% - 0.875rem) 0%, calc(50% + 0.875rem) 0%, 88% 100%, 5% 100%)',
              transformOrigin: '50% 0%',
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(255,241,214,0.85), rgba(255,196,60,0.25) 40%, rgba(255,196,60,0.08) 100%)',
              }}
            />
            {/* color desk counter-rotated about the same apex so it stays pinned to the b&w desk */}
            <div
              className="absolute inset-x-0 bottom-3 aspect-[1307/800] lamp-sway-counter"
              style={{ transformOrigin: '50% -4.25rem' }}
            >
              <img
                src={colorDesk}
                alt="Desk lit by the lamp"
                className="absolute inset-0 w-full h-full object-fill"
              />
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="/Michelle_Dominic_Range.pdf"
            download
            className="group relative inline-flex items-center gap-2 bg-cyan-signal text-ink font-body font-extrabold text-sm tracking-wider px-6 py-3 clip-corner hover:bg-vellum transition-colors"
          >
            <span className="flex flex-col items-start leading-tight">
              OPEN CASE FILE
              <span className="text-[0.65rem] tracking-widest opacity-70">RÉSUMÉ · PDF</span>
            </span>
            <ChevronDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
          </a>
          <a
            href="#wiretap"
            className="flex flex-col items-start leading-tight font-body font-extrabold text-vellum text-sm tracking-wider px-6 py-3 border-2 border-crimson hover:bg-crimson hover:text-vellum transition-colors clip-corner"
          >
            TRANSMIT INTEL
            <span className="text-[0.65rem] tracking-widest opacity-70">CONTACT ME</span>
          </a>
        </div>

        {/* Mobile stats */}
        <div className="lg:hidden mt-12 grid grid-cols-2 gap-3 text-left">
          {STATS.map((s) => (
            <div key={s} className="flex items-start gap-2 font-body font-extrabold text-vellum text-xs tracking-wider">
              <span className="text-crimson">✗</span>
              {s}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
