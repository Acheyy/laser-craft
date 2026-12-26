import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import cutPieces from '~/assets/cut-pieces.svg?url'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { Highlight } from '~/components/PageHero'
import { Container, buttonClass, textLinkDark } from '~/components/ui'
import {
  ACRYLIC_PRICE_PER_CM2,
  PHONE_DISPLAY,
  PHONE_HREF,
  PLAQUE_MIN_PRICE,
  SHOW_CHRISTMAS_PROMO,
  formatAmount,
  formatLei,
  plaquePricing,
  whatsappHref,
} from '~/data/business'
import pieceSizes from '~/data/cut-pieces.gen.json'
import { type ProductPath, SERVICES_WHATSAPP_MESSAGE, getProduct } from '~/data/products'
import { formatSize, linkedShopProduct } from '~/data/shop'
import { plaqueAnchor } from '~/utils/plaque-order'
import { cutAnchor, cutExamples } from '~/utils/service-requests'

// First screen of /servicii, the page the menu calls "Prețuri": the price list
// itself, and priced pieces drawn to one scale on the cutting bed. Phones:
// title, list, drawing; from lg the list is beside the rest.

// Links a row of the list with its pieces on the bed (hover, app.css)
type Kind = 'placute' | 'plexiglas' | 'cadouri' | 'globuri' | 'lemn'

type PriceRow = {
  label: string
  hint: string
  price?: React.ReactNode
  kind?: Kind
  link: { to: ProductPath } | { to: '/servicii'; hash: string; activeOptions: { includeHash: true } }
}

const nameKeychain = linkedShopProduct('breloc-cu-nume')!
const plaqueMax = Math.max(...plaquePricing.map((item) => item.price))

const from = (value: number) => (
  <>
    <span className="font-sans text-sm font-medium text-zinc-600">de la</span> {formatLei(value)}
  </>
)

const fixedPrices: PriceRow[] = [
  {
    label: getProduct('/placute-adresa').label,
    hint: `${plaquePricing.length} mărimi, distanțiere incluse`,
    // The word joiners keep the range on one line
    price: `${formatAmount(PLAQUE_MIN_PRICE)}\u2060–\u2060${formatLei(plaqueMax)}`,
    kind: 'placute',
    link: { to: '/placute-adresa' },
  },
  {
    label: getProduct('/taiere-laser-plexiglas').label,
    hint: 'piese la comandă, în orice formă',
    price: (
      <>
        {formatLei(ACRYLIC_PRICE_PER_CM2)}
        <span className="font-sans text-sm font-medium text-zinc-600">/cm²</span>
      </>
    ),
    kind: 'plexiglas',
    link: { to: '/taiere-laser-plexiglas' },
  },
  {
    label: getProduct('/cadouri-personalizate').label,
    // The cheapest gift takes no name, so the price of the one that does
    hint: `brelocul cu nume: ${formatLei(nameKeychain.price)}`,
    price: from(getProduct('/cadouri-personalizate').fromPrice!),
    kind: 'cadouri',
    link: { to: '/cadouri-personalizate' },
  },
  {
    label: getProduct('/globuri-craciun-personalizate').label,
    hint: 'din lemn sau plexiglas',
    price: from(getProduct('/globuri-craciun-personalizate').fromPrice!),
    kind: 'globuri',
    link: { to: '/globuri-craciun-personalizate' },
  },
]
// Christmas leads while the promo is on, as in the menu
if (SHOW_CHRISTMAS_PROMO) fixedPrices.unshift(fixedPrices.pop()!)

const byOffer: PriceRow[] = [
  {
    label: 'Tăiere laser lemn și MDF',
    hint: 'și piele, textile, carton',
    kind: 'lemn',
    link: { to: '/servicii', hash: 'taiere-laser-lemn', activeOptions: { includeHash: true } },
  },
  {
    label: getProduct('/gravura-laser-craiova').label,
    hint: 'pe lemn, sticlă, piele',
    link: { to: '/gravura-laser-craiova' },
  },
  {
    label: getProduct('/litere-volumetrice').label,
    hint: 'pentru evenimente și firme',
    link: { to: '/litere-volumetrice' },
  },
]

export function PriceHero() {
  return (
    // clip, not hidden: the pieces are cut along the page's scroll
    <section className="price-hero relative overflow-clip bg-slate-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative pt-3.5 pb-9 sm:py-8 lg:py-10">
        <div className="grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] xl:gap-x-14">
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
                    Servicii
                  </span>
                </li>
              </ol>
            </nav>
            <h1 className="mt-2.5 text-[1.625rem] leading-[1.12] font-extrabold text-white text-balance sm:mt-3 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
              Servicii și <Highlight>prețuri</Highlight> de tăiere și gravură laser în Craiova
            </h1>
            <p className="mt-3 leading-relaxed text-zinc-300 max-sm:hidden sm:text-lg">
              Tăiere laser pe plexiglas, lemn și MDF, precum și gravură pe lemn, sticlă și piele, în
              atelierul nostru din Craiova.
            </p>
          </div>

          <div className="mt-4 min-w-0 sm:mt-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
            <PriceList />
          </div>

          <PriceScale className="mt-9 min-w-0 sm:mt-10 lg:mt-7" />
        </div>
      </Container>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
      />
    </section>
  )
}

function PriceList() {
  return (
    <>
      <div id="preturi" className="relative">
        {/* The sheet the list was cut from, as in the order forms */}
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 sm:translate-x-2 sm:translate-y-2"
        />
        <div className="relative rounded-2xl bg-white p-4 pt-3.5 text-zinc-900 sm:p-6">
          <h2 className="text-xl leading-tight font-bold sm:text-2xl">Prețuri</h2>
          <Rows rows={fixedPrices} className="mt-1.5 sm:mt-3" />
          <h3 className="mt-3 text-sm font-semibold text-amber-800 sm:mt-4">
            Cu preț prin ofertă gratuită
          </h3>
          <Rows rows={byOffer} />
          <a
            href={whatsappHref(SERVICES_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener"
            data-placement="hero"
            className={buttonClass('primary', 'md', 'mt-3 w-full sm:mt-4 sm:min-h-14')}
          >
            <WhatsAppIcon className="h-5 w-5 shrink-0" />
            Cereți ofertă pe WhatsApp
          </a>
        </div>
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-x-4 text-[15px] text-zinc-300 lg:mt-5">
        Aveți o întrebare?
        <a
          href={PHONE_HREF}
          data-placement="hero"
          className={`inline-flex min-h-11 items-center gap-1.5 ${textLinkDark}`}
        >
          <Icon name="phone" className="h-4 w-4 shrink-0" />
          Sunați: {PHONE_DISPLAY}
        </a>
      </p>
    </>
  )
}

function Rows({ rows, className = '' }: { rows: PriceRow[]; className?: string }) {
  return (
    <ul className={`divide-y divide-paper-line ${className}`}>
      {rows.map((row) => (
        <li key={row.label}>
          <Link
            {...row.link}
            data-kind={row.kind}
            className="price-row group relative flex items-center gap-3 py-1.5 sm:py-2.5"
          >
            <span className="min-w-0 flex-1">
              <span className="block leading-snug font-semibold group-hover:text-amber-800">
                {row.label}
              </span>{' '}
              <span className="block text-sm leading-snug text-zinc-600">{row.hint}</span>
            </span>
            {row.price ? (
              <span className="shrink-0 text-right font-display text-xl leading-none font-bold whitespace-nowrap tabular-nums sm:text-2xl">
                <span className="sr-only">; preț&nbsp;</span>
                {row.price}
              </span>
            ) : (
              <Icon name="arrowRight" className="h-5 w-5 shrink-0 text-amber-700" />
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}

// --- Drawing to scale -------------------------------------------------------

type PieceId = keyof typeof pieceSizes

type Piece = {
  id: PieceId | 'panou'
  name: string
  // The rest of the name, only read out on phones, where it doesn't fit
  more?: string
  // The published size; the shape keeps the proportions of the photo inside it
  size: string
  price: string
  kind: Kind
  // Seconds after which it is cut
  at: number
  link: { to: ProductPath; hash?: string } | { to: '/magazin/$slug'; params: { slug: string } }
}

function shopPiece(
  id: PieceId,
  slug: string,
  name: string,
  more: string,
  kind: Kind,
  at: number,
): Piece {
  const product = linkedShopProduct(slug)!
  return {
    id,
    name,
    more,
    size: formatSize(product.size),
    price: formatLei(product.price),
    kind,
    at,
    link: { to: '/magazin/$slug', params: { slug } },
  }
}

const plaque = plaquePricing[0]
// The square panel of the calculator's examples
const panel = cutExamples.find((item) => item.width === item.height)!
const PANEL_CM = panel.width

const rows: Piece[][] = [
  [
    {
      id: 'placuta',
      name: 'Plăcuță de adresă',
      size: plaque.size,
      price: formatLei(plaque.price),
      kind: 'placute',
      at: 0.3,
      link: { to: '/placute-adresa', hash: plaqueAnchor(plaque) },
    },
    {
      id: 'panou',
      name: 'Panou din plexiglas',
      size: `${PANEL_CM}\u00a0×\u00a0${PANEL_CM}\u00a0cm`,
      price: `≈\u00a0${formatLei(panel.price)}`,
      kind: 'plexiglas',
      at: 1.3,
      link: { to: '/taiere-laser-plexiglas', hash: cutAnchor(panel) },
    },
  ],
  [
    shopPiece('love', 'decor-love-pisici', 'Decor', ' „LOVE”', 'cadouri', 1.9),
    shopPiece('inima', 'breloc-inima-geometrica', 'Breloc', ' inimă', 'cadouri', 2.4),
    shopPiece('glob', 'glob-craciun-cu-nume', 'Glob', ' plexiglas', 'globuri', 2.7),
    shopPiece('globLemn', 'glob-craciun-lemn-craiova', 'Glob lemn', '', 'lemn', 3.1),
  ],
]

// Real pieces, traced from their photos (scripts/trace-cut-paths.py), at the
// published prices and sizes. --cm is one centimetre on the screen: the same
// for all the pieces and for the grid of the bed (app.css).
function PriceScale({ className }: { className: string }) {
  return (
    <figure className={className}>
      <div className="laser-bed relative p-2 sm:p-3 lg:p-4">
        <div className="price-bed rounded-lg bg-[#0b1222]">
          {rows.map((pieces, index) => (
            <ul key={index} className="price-bed-row">
              {pieces.map((piece) => (
                <li key={piece.id}>
                  <Link
                    {...piece.link}
                    data-kind={piece.kind}
                    className="scale-piece block rounded-md text-center"
                    style={{ '--at': `${piece.at}s` } as React.CSSProperties}
                  >
                    {piece.id === 'panou' ? <Panel /> : <Shape id={piece.id} />}{' '}
                    <span className="mt-1.5 block text-xs font-medium whitespace-nowrap text-zinc-300 sm:mt-2 sm:text-sm">
                      {piece.name}
                      {piece.more && <span className="max-sm:sr-only">{piece.more}</span>}
                    </span>{' '}
                    <span className="block font-display text-lg leading-tight font-bold whitespace-nowrap text-white sm:text-xl">
                      {piece.price}
                    </span>{' '}
                    <span className="block text-xs whitespace-nowrap text-zinc-300 sm:text-sm">
                      {piece.size}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <figcaption className="mt-2.5 text-sm leading-snug text-zinc-400">
        Desenate la aceeași scară: un pătrat are 5&nbsp;×&nbsp;5&nbsp;cm.
      </figcaption>
    </figure>
  )
}

function Shape({ id }: { id: PieceId }) {
  const { cm, width, height } = pieceSizes[id]
  const href = `${cutPieces}#${id}`
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      style={{ width: `calc(var(--cm) * ${cm[0]})` }}
      className={`scale-shape scale-${id} mx-auto block h-auto overflow-visible`}
    >
      {id === 'placuta' && (
        // Two layers: the gold one shows through the cut-out text
        <rect x="3" y="3" width={width - 6} height={height - 6} className="scale-gold" />
      )}
      <use href={href} className="scale-fill" />
      {id === 'placuta' && (
        <>
          <circle cx="27" cy={height / 2} r="9" className="scale-spacer" />
          <circle cx={width - 27} cy={height / 2} r="9" className="scale-spacer" />
        </>
      )}
      <use href={href} className="scale-line" strokeWidth={id === 'placuta' ? 3.5 : 8} />
    </svg>
  )
}

// A clear acrylic panel ruled in square centimetres, with one of them lit: the
// price of the material is by its area.
function Panel() {
  const side = PANEL_CM * 10
  return (
    <svg
      viewBox={`0 0 ${side} ${side}`}
      aria-hidden="true"
      style={{ width: `calc(var(--cm) * ${PANEL_CM})` }}
      className="scale-shape mx-auto block h-auto overflow-visible"
    >
      <defs>
        <pattern id="cm-patrat" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="0.6" />
        </pattern>
      </defs>
      <g className="scale-fill">
        <rect width={side} height={side} fill="#cfe3ee" fillOpacity="0.16" />
        <rect width={side} height={side} fill="url(#cm-patrat)" />
        <rect width={side} height={side} fill="none" stroke="#dbe9f1" strokeWidth="1.6" />
        <rect x="90" y="60" width="10" height="10" className="fill-amber-400" />
      </g>
      <text
        x={side / 2}
        y="106"
        textAnchor="middle"
        className="scale-rate fill-amber-300 font-sans font-semibold"
      >
        1 cm² = {formatLei(ACRYLIC_PRICE_PER_CM2)}
      </text>
      <rect
        width={side}
        height={side}
        pathLength={1}
        className="scale-line"
        strokeWidth="2.2"
      />
    </svg>
  )
}
