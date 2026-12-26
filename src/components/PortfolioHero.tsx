import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import { useEffect, useRef } from 'react'
import brelocLines from '~/assets/contururi/breloc.svg?no-inline'
import globLines from '~/assets/contururi/glob.svg?no-inline'
import inimaLines from '~/assets/contururi/inima.svg?no-inline'
import loveLines from '~/assets/contururi/love.svg?no-inline'
import numarLines from '~/assets/contururi/numar.svg?no-inline'
import placutaLines from '~/assets/contururi/placuta.svg?no-inline'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { Container } from '~/components/ui'
import { RESPONSE_TIME, SHOW_CHRISTMAS_PROMO } from '~/data/business'

// Each piece twice in the same frame: its photo, and the contours the laser
// follows, traced from that photo (scripts/trace-cut-paths.py).
type Piece = { image: ImageName; lines: string }

const numar: Piece = {
  image: '/img/products/numar-casa-plexiglas-negru-model-floral',
  lines: numarLines,
}
const breloc: Piece = {
  image: '/img/products/breloc-nume-plexiglas-doua-straturi',
  lines: brelocLines,
}
const placuta: Piece = {
  image: '/img/products/placuta-adresa-plexiglas-negru-auriu-frontal',
  lines: placutaLines,
}
const love: Piece = {
  image: '/img/products/decor-love-pisici-plexiglas-roz',
  lines: loveLines,
}
const inima: Piece = {
  image: '/img/products/ornament-craciun-inima-geometrica-roz',
  lines: inimaLines,
}
const glob: Piece = {
  image: '/img/products/glob-craciun-cu-nume-personalizat',
  lines: globLines,
}

// Phones show the first four in two rows, tablets the four in one row, and
// the line rests across a piece at each size (--rest in app.css).
const pieces = SHOW_CHRISTMAS_PROMO
  ? [glob, breloc, placuta, love, numar]
  : [numar, breloc, placuta, love, inima]

// First screen of /portofoliu: five pieces of the portfolio under one laser
// line. Behind the line they are finished, ahead of it they are still the
// contours to cut. The line crosses them once on load, in CSS (.reveal-* in
// app.css), then rests half-way and can be moved.
export function PortfolioHero({
  title,
  intro,
  actions,
}: {
  title: React.ReactNode
  intro: React.ReactNode
  actions: React.ReactNode
}) {
  return (
    <section className="relative overflow-hidden bg-slate-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative pt-3.5 pb-8 sm:py-10 lg:pt-12 lg:pb-9">
        <div className="grid gap-x-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)] lg:items-end">
          <div className="min-w-0">
            <nav aria-label="Cale de navigare">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-400">
                <li>
                  <Link to="/" className="-my-3 inline-block py-3 hover:text-amber-300">
                    Acasă
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">›</span>
                  <span aria-current="page" className="text-zinc-200">
                    Portofoliu
                  </span>
                </li>
              </ol>
            </nav>
            <h1 className="mt-2.5 text-[1.625rem] leading-[1.12] font-extrabold text-white text-balance sm:mt-3 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] xl:text-5xl xl:leading-[1.06]">
              {title}
            </h1>
          </div>

          <div className="min-w-0 max-lg:order-1 max-lg:mt-5">
            <div className="leading-relaxed text-zinc-300 sm:text-lg">{intro}</div>
            <div data-placement="hero" data-hero-actions className="mt-5">
              {actions}
            </div>
            <p className="mt-3 text-sm text-zinc-400">{RESPONSE_TIME}</p>
          </div>

          <CutReveal className="mt-4 max-sm:-mx-4 sm:mt-7 lg:col-span-2 lg:mt-9" />
        </div>
      </Container>
    </section>
  )
}

function CutReveal({ className }: { className: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const range = useRef<HTMLInputElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)

  const percentAt = (clientX: number) => {
    const { left, width } = stage.current!.getBoundingClientRect()
    return ((clientX - left) / width) * 100
  }

  // Where the line rests, which during the opening is not yet where it is
  const resting = () =>
    parseFloat(getComputedStyle(stage.current!).getPropertyValue('--cut')) || 0

  useEffect(() => describe(resting()), [])

  // `glide`: eases to the new place instead of keeping up with the finger
  const moveTo = (percent: number, glide: boolean) => {
    const cut = Math.min(100, Math.max(0, percent))
    const element = stage.current!
    element.style.setProperty('--cut-to', cut.toFixed(2))
    element.dataset.moved = glide ? 'glide' : 'drag'
    describe(cut)
  }

  const describe = (cut: number) => {
    const input = range.current!
    input.value = String(Math.round(cut))
    input.setAttribute('aria-valuetext', `${Math.round(cut)}% din planșă este tăiat`)
  }

  return (
    <div className={className}>
      <div
        ref={stage}
        className="reveal relative touch-pan-y overflow-clip select-none sm:rounded-2xl"
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse') return
          // From where the line is drawn, also half-way through the opening
          const from = percentAt(line.current!.getBoundingClientRect().left)
          drag.current = { x: event.clientX, from, moved: false }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          // The mouse only has to pass over it; a finger pulls the line from
          // where it is, so a touch that turns into scrolling moves nothing.
          if (event.pointerType === 'mouse') return moveTo(percentAt(event.clientX), true)
          const start = drag.current
          if (!start) return
          const dx = event.clientX - start.x
          if (!start.moved && Math.abs(dx) < 4) return
          start.moved = true
          moveTo(start.from + (dx / event.currentTarget.clientWidth) * 100, false)
        }}
        onPointerUp={(event) => {
          if (drag.current && !drag.current.moved) moveTo(percentAt(event.clientX), true)
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
        // A pressed mouse moves the line, not a copy of the photo
        onDragStart={(event) => event.preventDefault()}
      >
        <Panels>
          {/* On the sharpest phones a little under their pixels, for a faster
              first screen. Only the first is loaded ahead: the rest, and the
              drawings, wait for the styles instead of slowing them down. */}
          {({ image }, index) => (
            <ResponsiveImage
              name={image}
              alt=""
              sizes="(min-width: 1280px) 240px, (min-width: 640px) 24vw, 34vw"
              priority={index === 0}
              className="h-full w-full object-cover"
            />
          )}
        </Panels>
        {/* The drawing slides out behind the line while its content stays
            put: two opposite moves, which the browser does without
            repainting. */}
        <div aria-hidden="true" className="reveal-window absolute inset-0 overflow-hidden">
          <div className="reveal-drawing absolute inset-0">
            <Panels>
              {({ lines }) => (
                <img
                  loading="lazy"
                  src={lines}
                  alt=""
                  width="1200"
                  height="1607"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              )}
            </Panels>
          </div>
        </div>
        <input
          ref={range}
          type="range"
          min="0"
          max="100"
          defaultValue="50"
          aria-label="Linia laserului: în stânga ei piesele tăiate, în dreapta contururile lor"
          onFocus={() => describe(resting())}
          onChange={(event) => moveTo(Number(event.currentTarget.value), true)}
          className="peer pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
        <div
          ref={line}
          aria-hidden="true"
          className="reveal-line pointer-events-none absolute inset-0 peer-focus-visible:[&>span]:ring-4 peer-focus-visible:[&>span]:ring-white"
        >
          <span className="absolute top-1/2 left-0 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-lg shadow-orange-600/40">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
            </svg>
          </span>
        </div>
      </div>
      <p className="mt-2.5 flex justify-between gap-4 text-[13px] text-zinc-400 max-sm:px-4 sm:mt-3 sm:text-sm">
        <span>
          <span aria-hidden="true">← </span>Piesa tăiată
        </span>
        <span>
          Conturul piesei<span aria-hidden="true"> →</span>
        </span>
      </p>
    </div>
  )
}

function Panels({ children }: { children: (piece: Piece, index: number) => React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-[3px] sm:grid-cols-4 lg:grid-cols-5">
      {pieces.map((piece, index) => (
        <div
          key={piece.image}
          className={`reveal-panel aspect-[12/11] overflow-hidden sm:aspect-[3/4] ${
            index === 4 ? 'max-lg:hidden' : ''
          }`}
        >
          {children(piece, index)}
        </div>
      ))}
    </div>
  )
}
