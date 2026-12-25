import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import { useState } from 'react'
import { Icon } from '~/components/Icon'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { PLAQUE_MIN_PRICE, formatLei } from '~/data/business'
import cutPaths from '~/data/cut-paths.gen.json'
import { linkedShopProduct } from '~/data/shop'

// The hero's cutting bed: the laser follows the real contours of a finished
// piece (cut-outs first, outline last, as the machine does), then the light
// comes on over the photo of that piece.
//
// It is all CSS (app.css, .laser-*), so it starts with the first paint and
// doesn't wait for hydration; React only swaps the piece. It plays once per
// piece and stops in under 5 seconds, so it needs no pause control. The photo
// is a normal <img> under the overlay: with reduced motion, without
// motion-path support or for a crawler, the stage is simply the photo.
//
// The contours are traced from the same 3:4 photos by
// scripts/trace-cut-paths.py, so `slice` on the SVG and object-cover on the
// photo line up at every size.
type Piece = {
  id: keyof typeof cutPaths
  image: ImageName
  alt: string
  label: string
  // Shop product (its page and price); without one, the address plaque page
  shopSlug?: string
  // A standard plaque, so the plaque price list applies to it
  priced?: boolean
}

const pieces: Piece[] = [
  {
    id: 'numar',
    image: '/img/products/numar-casa-plexiglas-negru-model-floral',
    alt: 'Număr de casă 32 din plexiglas negru, cu model floral decupat laser, montat pe perete',
    label: 'Număr de casă cu model floral',
  },
  {
    id: 'placuta',
    image: '/img/products/placuta-adresa-plexiglas-negru-auriu-frontal',
    alt: 'Plăcuță de adresă din plexiglas negru și auriu pe două straturi, cu numărul 35 și textul „Str. Zorilor”',
    label: 'Plăcuță de adresă pe 2 straturi',
    priced: true,
  },
  {
    id: 'love',
    image: '/img/products/decor-love-pisici-plexiglas-roz',
    alt: 'Decor „LOVE” din plexiglas roz tăiat laser, cu siluete de pisici integrate în litere',
    label: 'Decor „LOVE” cu pisici',
    shopSlug: 'decor-love-pisici',
  },
]

const CUT_SECONDS = 3.4
const START_SECONDS = 0.3

export function LaserStage({ className = '' }: { className?: string }) {
  // `run` restarts the cut when the current piece is chosen again.
  const [{ index, run }, setState] = useState({ index: 0, run: 0 })
  const piece = pieces[index]

  return (
    <div className={className}>
      <div className="laser-bed relative p-2.5 sm:p-4">
        <div className="relative aspect-[5/4] overflow-hidden rounded-lg bg-slate-800 sm:aspect-[4/3] lg:aspect-square">
          {/* The phone size is understated on purpose: the 800w file is sharp
              enough on 3x screens and half the bytes of the 1200w one. */}
          <ResponsiveImage
            key={piece.id}
            name={piece.image}
            alt={piece.alt}
            sizes="(min-width: 1280px) 512px, (min-width: 1024px) 40vw, (min-width: 640px) calc(100vw - 80px), 72vw"
            priority
            className="h-full w-full object-cover"
          />
          <CutOverlay key={`${piece.id}-${run}`} piece={piece} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 sm:mt-4 sm:gap-4">
        <div role="group" aria-label="Alegeți piesa tăiată cu laserul" className="flex shrink-0 gap-2">
          {pieces.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={i === index}
              aria-label={item.label}
              onClick={() => setState((state) => ({ index: i, run: state.run + 1 }))}
              className={`laser-pick h-12 w-12 overflow-hidden rounded-lg transition-[opacity,box-shadow] duration-200 focus-visible:opacity-100 focus-visible:outline-white! sm:h-14 sm:w-14 ${
                i === index
                  ? 'ring-2 ring-amber-400'
                  : 'opacity-65 ring-1 ring-white/25 hover:opacity-100'
              }`}
            >
              <ResponsiveImage
                name={item.image}
                alt=""
                sizes="84px"
                className="h-full w-full scale-150 object-cover"
              />
            </button>
          ))}
        </div>
        <PieceCaption piece={piece} />
      </div>
    </div>
  )
}

function PieceCaption({ piece }: { piece: Piece }) {
  const product = linkedShopProduct(piece.shopSlug)
  const linkClass =
    'inline-flex min-h-8 items-center gap-1.5 font-medium text-amber-300 transition-colors hover:text-amber-200'
  return (
    <p className="min-w-0 text-sm leading-snug">
      <span className="block font-semibold text-white">{piece.label}</span>
      {product ? (
        <Link to="/magazin/$slug" params={{ slug: product.slug }} className={linkClass}>
          {formatLei(product.price)} în magazin
          <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
        </Link>
      ) : (
        <Link to="/placute-adresa" className={linkClass}>
          {piece.priced
            ? `Plăcuțe de la ${formatLei(PLAQUE_MIN_PRICE)}`
            : 'Plăcuțe de adresă'}
          <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
        </Link>
      )}
    </p>
  )
}

function CutOverlay({ piece }: { piece: Piece }) {
  const { height, paths, lengths } = cutPaths[piece.id]
  const total = lengths.reduce((sum, length) => sum + length, 0)
  const seconds = (length: number) => (length / total) * CUT_SECONDS
  let done = 0

  return (
    <div
      aria-hidden="true"
      className="laser-overlay pointer-events-none absolute inset-0"
      style={
        {
          '--laser-start': `${START_SECONDS}s`,
          '--laser-cut': `${CUT_SECONDS}s`,
        } as React.CSSProperties
      }
    >
      <div className="laser-sheet absolute inset-0" />
      <svg
        viewBox={`0 0 1200 ${height}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <defs>
          {/* A gradient, not a blur filter: Safari ignores CSS filters on
              SVG child elements. */}
          <radialGradient id="laser-glow">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.12" stopColor="#ffd27a" stopOpacity="0.95" />
            <stop offset="0.4" stopColor="#ff6900" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ff6900" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="laser-lines">
          {/* The laser runs at a constant speed, so each contour's delay and
              duration follow from its length. */}
          {paths.map((d, i) => {
            const at = START_SECONDS + seconds(done)
            done += lengths[i]
            return (
              <path
                key={i}
                d={d}
                pathLength={1}
                style={
                  {
                    '--at': `${at.toFixed(3)}s`,
                    '--for': `${seconds(lengths[i]).toFixed(3)}s`,
                  } as React.CSSProperties
                }
              />
            )
          })}
        </g>
        {/* The head: the gantry's two rails and the hot spot. One motion path
            through all contours keeps it on the line being drawn. */}
        <g className="laser-head" style={{ offsetPath: `path("${paths.join('')}")` }}>
          <path d="M-1400 0H1400M0-1800V1800" className="laser-gantry" />
          <circle r="70" fill="url(#laser-glow)" />
        </g>
      </svg>
    </div>
  )
}
