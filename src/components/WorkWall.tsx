import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { ResponsiveImage, imageMeta } from '~/components/ResponsiveImage'
import { PLAQUE_MIN_PRICE, formatLei, whatsappHref } from '~/data/business'
import { type WorkEntry, workRequest } from '~/data/portfolio'
import { plaqueModelAnchor } from '~/utils/plaque-order'

export const workElementId = (id: string) => `lucrare-${id}`
// The page has one hidden element with this id and the hint for all the tiles
export const ENLARGE_HINT_ID = 'mareste-fotografia'

// A work of the portfolio: the photo, its name and material, and the way to
// order one. The name is the link, and its ::after layer makes the whole tile
// open the photo viewer; before the page is ready, or without JavaScript, the
// same link opens the large photo itself.
export function WorkTile({
  work,
  onOpen,
  sizes,
  frame,
  tone = 'light',
  compact = false,
  className = '',
  photoClassName = '',
  captionClassName = '',
  style,
}: {
  work: WorkEntry
  onOpen: (work: WorkEntry) => void
  sizes: string
  // Classes that give the photo its shape
  frame: string
  tone?: 'light' | 'dark'
  // Smaller text on phones, for three tiles in a row
  compact?: boolean
  className?: string
  photoClassName?: string
  captionClassName?: string
  // CSS variables for the classes above
  style?: Record<`--${string}`, string>
}) {
  const dark = tone === 'dark'
  const { widths } = imageMeta(work.image)
  return (
    <li
      id={workElementId(work.id)}
      style={style as React.CSSProperties}
      className={`group relative isolate flex min-w-0 flex-col ${className}`}
    >
      {/* Under the caption, which may overlap its lower edge. The caption
          itself is not positioned: the link's layer has to cover the tile. */}
      <div className={`relative -z-10 overflow-clip ${frame}`}>
        <ResponsiveImage
          name={work.image}
          alt={work.alt}
          sizes={sizes}
          style={work.position ? { objectPosition: work.position } : undefined}
          // Out of the flow: in a clipped frame it would stretch the frame
          // to its own shape
          className={`absolute inset-0 h-full w-full ${work.whole ? 'object-contain' : 'object-cover'} ${
            work.onWhite ? 'mix-blend-multiply forced-colors:mix-blend-normal' : ''
          } ${photoClassName}`}
        />
      </div>
      <div className={`flex flex-1 flex-col ${captionClassName}`}>
        <h3
          className={`leading-snug font-semibold text-pretty sm:text-base ${
            compact
              ? 'text-[0.8125rem] wrap-anywhere min-[375px]:text-sm'
              : 'text-[0.9375rem]'
          } ${dark ? 'text-white' : 'text-zinc-900'}`}
        >
          <a
            href={`${work.image}-${widths[widths.length - 1]}.webp`}
            aria-haspopup="dialog"
            aria-describedby={ENLARGE_HINT_ID}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              onOpen(work)
            }}
            className={`after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-amber-400 ${
              dark ? 'group-hover:text-amber-300' : 'group-hover:text-amber-800'
            }`}
          >
            {work.title}
          </a>
        </h3>
        <p
          className={`mt-0.5 leading-snug sm:text-sm ${compact ? 'text-xs' : 'text-[0.8125rem]'} ${
            dark ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          {work.material}
        </p>
        {work.description && (
          <p
            className={`mt-1 text-sm leading-snug max-sm:hidden ${
              dark ? 'text-zinc-300' : 'text-zinc-700'
            }`}
          >
            {work.description}
          </p>
        )}
        <div className={`mt-auto flex items-center pt-1 ${compact ? 'justify-center' : 'justify-between'}`}>
          <WorkAction
            work={work}
            small
            className={`relative z-10 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold ${
              dark ? 'text-amber-300 hover:text-amber-200' : 'text-amber-800 hover:text-amber-950'
            }`}
          />
          {/* Beside the photo, not on it: some pieces reach its corners */}
          {!compact && (
            <Icon
              name="expand"
              className={`h-[1.125rem] w-[1.125rem] shrink-0 transition-colors group-hover:text-amber-500 ${
                dark ? 'text-zinc-400' : 'text-zinc-500'
              }`}
            />
          )}
        </div>
      </div>
    </li>
  )
}

// Where a work leads: the shop, the plaque order form with that model, or a
// WhatsApp message that names it. A one-off outside the offer leads nowhere.
export function WorkAction({
  work,
  className,
  small = false,
}: {
  work: WorkEntry
  className: string
  // Under a tile: on phones in two lines, which is what fits there
  small?: boolean
}) {
  // Tells the repeated links apart in a screen reader's list
  const which = <span className="sr-only">: {work.title}</span>
  if (work.unique) {
    return small ? (
      <p className="flex min-h-11 items-center text-sm text-zinc-600">Proiect unicat</p>
    ) : null
  }
  if (!work.shop && !work.plaqueModel) {
    return (
      <a
        href={whatsappHref(workRequest(work))}
        target="_blank"
        rel="noopener"
        data-placement="portfolio"
        className={className}
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0" />
        Cereți ofertă
        {which}
      </a>
    )
  }
  const price = work.shop
    ? formatLei(work.shop.price)
    : `de la ${formatLei(PLAQUE_MIN_PRICE)}`
  const arrow = <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
  const label = small ? (
    <span className="sm:flex sm:items-center sm:gap-1.5">
      {price}
      <span aria-hidden="true" className="max-sm:hidden">
        ·
      </span>{' '}
      <span className="flex items-center gap-1.5">
        Comandați
        {arrow}
      </span>
      {which}
    </span>
  ) : (
    <>
      <span>
        {price} · Comandați
        {which}
      </span>
      {arrow}
    </>
  )
  return work.shop ? (
    <Link to="/magazin/$slug" params={{ slug: work.shop.slug }} className={className}>
      {label}
    </Link>
  ) : (
    <Link
      to="/placute-adresa"
      hash={plaqueModelAnchor({ id: work.plaqueModel! })}
      className={className}
    >
      {label}
    </Link>
  )
}

export function WorkSectionHeader({
  id,
  title,
  intro,
  link,
  dark = false,
}: {
  id: string
  title: string
  intro: string
  link: React.ReactNode
  dark?: boolean
}) {
  return (
    <div className="mb-6 flex flex-col items-start gap-x-8 gap-y-1 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <h2
          id={id}
          className={`text-2xl font-bold text-balance sm:text-3xl lg:text-4xl lg:leading-[1.12] ${
            dark ? 'text-white' : 'text-zinc-900'
          }`}
        >
          {title}
        </h2>
        <p className={`mt-2 leading-relaxed sm:text-lg ${dark ? 'text-zinc-300' : 'text-zinc-600'}`}>
          {intro}
        </p>
      </div>
      {link}
    </div>
  )
}
