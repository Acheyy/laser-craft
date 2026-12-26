import { Link } from '@tanstack/react-router'
import * as React from 'react'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { PhotoOutline } from '~/components/PhotoOutline'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { InCartBadge, OrderForm, flyToCart, productMeta, quickAdd } from '~/components/Shop'
import { formatLei, whatsappHref } from '~/data/business'
import contours from '~/data/cut-paths-breloc.gen.json'
import { getProduct } from '~/data/products'
import { type ShopProduct, formatPrice, linkedShopProduct } from '~/data/shop'

// The pieces of /cadouri-personalizate that the shop shows differently: the
// name keychain with its order form right on the page, compact rows, and
// cards for the models made on request.

// --- Name keychain ---------------------------------------------------------

const nameKeychain = linkedShopProduct('breloc-cu-nume')!

export function NameKeychain() {
  const photo = React.useRef<HTMLDivElement>(null)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 sm:gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
      <div
        ref={photo}
        className="gift-feature photo-traced relative -mx-4 aspect-[16/9] overflow-clip sm:mx-0 lg:aspect-[4/3]"
      >
        <ResponsiveImage
          name={nameKeychain.image}
          alt={nameKeychain.alt}
          sizes="(min-width: 1280px) 670px, (min-width: 1024px) 54vw, 94vw"
          className="h-full w-full object-cover"
        />
        <PhotoOutline contours={contours} />
      </div>
      <div>
        <h3 className="font-display text-2xl leading-tight font-bold text-white sm:text-3xl">
          <Link
            to="/magazin/$slug"
            params={{ slug: nameKeychain.slug }}
            className="hover:text-amber-300"
          >
            {nameKeychain.name}
          </Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
          <span className="font-display text-3xl leading-tight font-bold text-amber-300">
            {formatPrice(nameKeychain)}
          </span>
          <span className="text-zinc-300">/ bucată, cu numele inclus</span>
        </p>
        {/* Phones: the colours only, to leave the form on the screen */}
        <p className="mt-1 text-zinc-300 sm:hidden">Plexiglas alb și roz</p>
        <p className="mt-1.5 leading-relaxed text-zinc-300 max-sm:hidden">{nameKeychain.summary}</p>
        <div className="mt-4 rounded-2xl bg-white p-4 text-zinc-900 shadow-xl shadow-slate-950/30 sm:p-6">
          <OrderForm product={nameKeychain} flyFrom={photo} />
        </div>
      </div>
    </div>
  )
}

// --- Row -------------------------------------------------------------------

type Piece = {
  image: ImageName
  alt: string
  title: string
  meta: string
  description: string
  position?: string
}

const actionBase =
  'relative z-10 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-3 text-sm sm:px-4 font-semibold whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] max-[374px]:px-2.5'

// A shop piece on one line: photo, price, "Adăugați" (adds one, as on the
// shop's cards)
export function ShopRow({ product, position }: { product: ShopProduct; position?: string }) {
  const photo = React.useRef<HTMLDivElement>(null)
  return (
    <Row
      photoRef={photo}
      linked
      badge={<InCartBadge slug={product.slug} className="top-1.5 left-1.5" />}
      image={product.image}
      alt={product.alt}
      position={position}
      meta={productMeta(product)}
      description={product.summary}
      title={
        <Link
          to="/magazin/$slug"
          params={{ slug: product.slug }}
          className="after:absolute after:inset-0 after:rounded-2xl group-hover:text-amber-300"
        >
          {product.name}
        </Link>
      }
      price={
        <>
          {formatPrice(product)}
          <span className="font-sans text-sm font-medium text-zinc-400">/buc.</span>
        </>
      }
      action={
        <button
          type="button"
          onClick={() => {
            quickAdd(product)
            flyToCart(photo.current)
          }}
          aria-label={`Adăugați în coș: ${product.name}`}
          className={`${actionBase} border-transparent bg-white text-slate-950 hover:bg-amber-300`}
        >
          <Icon name="bag" className="h-4 w-4 shrink-0" />
          Adăugați
        </button>
      }
    />
  )
}

// A model made on request, on the same kind of line
export function RequestRow({ piece }: { piece: Piece }) {
  return (
    <Row
      {...piece}
      price={<span className="font-sans text-[15px] font-semibold">La cerere</span>}
      action={
        <RequestLink
          piece={piece}
          className="border-white/30 text-white hover:border-white/60 hover:bg-white/10"
        />
      }
    />
  )
}

function Row({
  linked = false,
  badge,
  photoRef,
  image,
  alt,
  position,
  title,
  meta,
  description,
  price,
  action,
}: {
  // The whole row opens the product page, so it reacts to the pointer
  linked?: boolean
  badge?: React.ReactNode
  photoRef?: React.Ref<HTMLDivElement>
  image: ImageName
  alt: string
  position?: string
  title: React.ReactNode
  meta: string
  description: string
  price: React.ReactNode
  action: React.ReactNode
}) {
  return (
    <article
      className={`group relative grid h-full grid-cols-[6.5rem_minmax(0,1fr)] overflow-clip rounded-2xl bg-white/[0.045] ring-1 ring-inset ring-white/10 sm:grid-cols-[11rem_minmax(0,1fr)] ${
        linked ? 'transition-colors hover:bg-white/[0.07]' : ''
      }`}
    >
      <div ref={photoRef} className="relative overflow-hidden">
        <ResponsiveImage
          name={image}
          alt={alt}
          sizes="(min-width: 640px) 200px, 130px"
          style={position ? { objectPosition: position } : undefined}
          className={`absolute inset-0 h-full w-full object-cover ${
            linked
              ? 'transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]'
              : ''
          }`}
        />
        {badge}
      </div>
      <div className="flex min-w-0 flex-col p-3.5 sm:p-5">
        <h3 className="leading-snug font-semibold text-white sm:text-lg">{title}</h3>
        <p className="mt-0.5 text-[13px] leading-snug text-zinc-400 sm:text-sm">{meta}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">{description}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-2 pt-3">
          <p className="font-display text-xl leading-none font-bold text-white sm:text-2xl">
            {price}
          </p>
          {action}
        </div>
      </div>
    </article>
  )
}

const giftRequest = getProduct('/cadouri-personalizate').whatsappMessage

function RequestLink({
  piece,
  className,
  request = giftRequest,
}: {
  piece: Piece
  className: string
  request?: string
}) {
  const material = `${piece.meta.charAt(0).toLowerCase()}${piece.meta.slice(1)}`
  return (
    <a
      href={whatsappHref(`${request} Modelul: ${piece.title} (${material}).`)}
      target="_blank"
      rel="noopener"
      data-placement="model-card"
      aria-label={`Cereți ofertă pe WhatsApp: ${piece.title}`}
      className={`${actionBase} ${className}`}
    >
      <WhatsAppIcon className="h-4 w-4 shrink-0 max-[389px]:hidden" />
      Cereți ofertă
    </a>
  )
}

// --- Card ------------------------------------------------------------------

// A model made on request between the shop's cards (ShopCard), in their shape
export function RequestCard({
  piece,
  sizes,
  request,
}: {
  piece: Piece
  sizes: string
  // First sentence of the WhatsApp message; the gift request by default
  request?: string
}) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="aspect-square overflow-hidden rounded-xl bg-slate-900 sm:aspect-[4/5]">
        <ResponsiveImage
          name={piece.image}
          alt={piece.alt}
          sizes={sizes}
          style={piece.position ? { objectPosition: piece.position } : undefined}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col pt-3 sm:pt-4">
        <h3 className="leading-snug font-semibold text-zinc-900 sm:text-lg">{piece.title}</h3>
        <p className="mt-1 text-[13px] leading-snug text-zinc-600 sm:text-sm">{piece.meta}</p>
        <p className="mt-1.5 hidden text-sm leading-relaxed text-zinc-600 sm:block">
          {piece.description}
        </p>
        <div className="mt-auto flex flex-col gap-2.5 pt-3">
          <p className="font-semibold text-zinc-900">Preț la cerere</p>
          <RequestLink
            piece={piece}
            request={request}
            className="border-field-line bg-white text-zinc-900 hover:border-zinc-600"
          />
        </div>
      </div>
    </article>
  )
}

// --- Occasions -------------------------------------------------------------

export type Occasion = {
  title: string
  // What to give: a shop product, or something else with its own link
  text: React.ReactNode
  image: ImageName
  position?: string
  price?: number
}

// Each row has one link, stretched over all of it. The photos are decorative:
// the text names the piece.
export function OccasionList({ occasions }: { occasions: Occasion[] }) {
  return (
    <ul className="divide-y divide-paper-line border-y border-paper-line">
      {occasions.map((occasion) => (
        <li key={occasion.title} className="relative flex items-center gap-4 py-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-900">
            <ResponsiveImage
              name={occasion.image}
              alt=""
              sizes="84px"
              style={occasion.position ? { objectPosition: occasion.position } : undefined}
              className="h-full w-full scale-110 object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="leading-snug font-semibold text-zinc-900 sm:text-lg">
              {occasion.title}
            </h3>
            <p className="mt-0.5 text-[15px] leading-snug text-zinc-600">{occasion.text}</p>
          </div>
          {occasion.price !== undefined && (
            <p className="shrink-0 font-bold whitespace-nowrap text-zinc-900">
              {formatLei(occasion.price)}
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
