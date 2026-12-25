import { Link, useRouterState } from '@tanstack/react-router'
import type * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { CartLink } from '~/components/CartLink'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { Logo } from '~/components/Logo'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { Container, buttonClass } from '~/components/ui'
import {
  HOURS_SHORT,
  PHONE_DISPLAY,
  PHONE_HREF,
  SHOW_CHRISTMAS_PROMO,
  formatLei,
  whatsappHref,
} from '~/data/business'
import {
  type Product,
  productGroups,
  products,
  whatsappMessageFor,
} from '~/data/products'
import { SHOP_MIN_PRICE } from '~/data/shop'

const pageLinks = [
  { to: '/magazin', label: 'Magazin' },
  { to: '/servicii', label: 'Prețuri' },
  { to: '/portofoliu', label: 'Portofoliu' },
  { to: '/despre-noi', label: 'Despre noi' },
  { to: '/contact', label: 'Contact' },
] as const

// Shown after the price hint rather than the title, so it never wraps onto a
// line of its own under a long product name.
function SeasonBadge({ product }: { product: Product }) {
  if (!SHOW_CHRISTMAS_PROMO || !product.seasonal) return null
  return (
    <span className="ml-1.5 inline-flex rounded-full bg-amber-400 px-2 py-0.5 align-[2px] text-[11px] leading-none font-bold uppercase tracking-wide text-slate-950">
      Sezon
    </span>
  )
}

// Thumbnails only load once a menu is about to open, so the closed menus cost
// nothing on page load.
function Thumb({ product, show, className }: { product: Product; show: boolean; className: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden bg-slate-800 ${className}`}>
      {show && (
        <ResponsiveImage
          name={product.menuImage ?? product.image}
          alt=""
          sizes="80px"
          style={product.menuImage ? { objectPosition: product.menuImagePosition } : undefined}
          className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.06]"
        />
      )}
    </span>
  )
}

// Desktop links: a line is cut along the header's bottom edge under the
// hovered link, and stays, in amber, under the current one (so the active
// state doesn't rely on the text colour alone).
const navLink =
  "relative inline-flex min-h-10 items-center rounded-lg px-3 text-[15px] font-medium transition-colors after:absolute after:inset-x-3 after:-bottom-3 after:h-0.5 after:origin-left after:rounded-full after:transition-transform after:duration-200 after:ease-out after:content-['']"
const navLinkIdle =
  'text-zinc-200 after:scale-x-0 after:bg-white/50 hover:text-white hover:after:scale-x-100'
const navLinkActive = 'text-amber-300 after:scale-x-100 after:bg-amber-400 hover:text-amber-200'

export function Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const [menusUsed, setMenusUsed] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Sets state only when the value flips
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setProductsOpen(false)
  }, [pathname])

  useEffect(() => {
    if (mobileOpen || productsOpen) setMenusUsed(true)
  }, [mobileOpen, productsOpen])

  // The sheet is lg:hidden; widening the window (or rotating a tablet) while
  // it is open would otherwise leave the page scroll-locked.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onChange = () => {
      if (desktop.matches) setMobileOpen(false)
    }
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [])

  // The open sheet covers the page: lock its scroll and make it inert, so Tab
  // and screen readers stay in the menu instead of reaching hidden links.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    document.documentElement.dataset.menu = mobileOpen ? 'open' : 'closed'
    const behind = document.querySelectorAll<HTMLElement>('#continut, #continut ~ footer')
    for (const el of behind) el.inert = mobileOpen
    return () => {
      document.body.style.overflow = ''
      for (const el of behind) el.inert = false
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!productsOpen && !mobileOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // Return focus to the toggle that opened the menu.
      document
        .querySelector<HTMLElement>(
          mobileOpen ? '[aria-controls="mobile-menu"]' : '[aria-controls="produse-menu"]',
        )
        // No scroll: the sticky toggle is always in view, and html's
        // scroll-padding would otherwise make focus() scroll the page up.
        ?.focus({ preventScroll: true })
      setProductsOpen(false)
      setMobileOpen(false)
    }
    const onClick = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) setProductsOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [productsOpen, mobileOpen])

  const productsActive = products.some((p) => p.to === pathname)
  const pageMessage = whatsappMessageFor(pathname)

  // Links to the current page don't change the pathname, so the effect above
  // misses them; close on any link tap inside the menus as well.
  const closeOnLink = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest('a')) {
      setMobileOpen(false)
      setProductsOpen(false)
    }
  }

  // The mobile sheet is a sibling of <header>, so nothing set on the header
  // (a transform, a filter) can become the containing block of the fixed sheet.
  //
  // The header keeps its 64px height in every state: the sheet, the portfolio
  // filter bar and the scroll padding are all pinned to it.
  return (
    <>
      <header
        onClickCapture={closeOnLink}
        className={`sticky top-0 z-50 border-b bg-slate-900 transition-[border-color,box-shadow] duration-200 ${
          scrolled ? 'border-white/10 shadow-lg shadow-black/25' : 'border-transparent'
        }`}
      >
        <Container>
          <div className="relative flex h-16 items-center justify-between gap-4">
            <Logo />

            <nav aria-label="Meniu principal" className="hidden items-center lg:flex">
              {/* Closes when focus moves to a control outside it. A click on
                  a non-focusable part of the panel blurs with no
                  relatedTarget and keeps it open. */}
              <div
                ref={dropdownRef}
                onBlur={(event) => {
                  const next = event.relatedTarget as Node | null
                  if (next && !event.currentTarget.contains(next)) setProductsOpen(false)
                }}
              >
                <button
                  type="button"
                  aria-expanded={productsOpen}
                  aria-controls="produse-menu"
                  onClick={() => setProductsOpen((open) => !open)}
                  // The photos start loading as the pointer or focus arrives.
                  onPointerEnter={() => setMenusUsed(true)}
                  onFocus={() => setMenusUsed(true)}
                  className={`${navLink} gap-1 ${
                    productsActive || productsOpen ? navLinkActive : navLinkIdle
                  }`}
                >
                  Produse
                  <Icon
                    name="chevronDown"
                    className={`w-4 h-4 transition-transform duration-200 ${productsOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Attached to the header's bottom edge and centred on its
                    row. `visibility` is transitioned on closing only: that
                    keeps the panel visible while it fades out, and the links
                    focusable from the first frame when it opens. */}
                <div
                  id="produse-menu"
                  className={`absolute left-1/2 top-full w-[min(62rem,100%)] -translate-x-1/2 rounded-b-3xl border border-transparent bg-white px-5 pt-5 pb-3 shadow-2xl shadow-black/40 ease-out ${
                    productsOpen
                      ? 'visible translate-y-0 opacity-100 transition-[opacity,translate] duration-200'
                      : 'invisible -translate-y-1.5 opacity-0 transition-[opacity,translate,visibility] duration-150'
                  }`}
                >
                  <div className="space-y-4">
                    {productGroups.map((group) => (
                      <div key={group.label}>
                        <p className="px-2.5 text-sm font-medium text-zinc-600">{group.label}</p>
                        <ul className="mt-1.5 grid grid-cols-3 gap-1">
                          {group.items.map((product) => (
                            <li key={product.to}>
                              <Link
                                to={product.to}
                                activeProps={{ className: 'bg-paper ring-1 ring-inset ring-paper-line' }}
                                className="group flex h-full items-center gap-3.5 rounded-2xl p-2.5 transition-colors hover:bg-paper"
                              >
                                <Thumb
                                  product={product}
                                  show={menusUsed}
                                  className="h-20 w-20 rounded-xl"
                                />
                                <span className="min-w-0">
                                  <span className="block leading-snug font-semibold text-balance text-zinc-900">
                                    {product.label}
                                  </span>
                                  <span className="mt-0.5 block text-sm leading-snug text-zinc-600">
                                    {product.hint}
                                    <SeasonBadge product={product} />
                                  </span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-7 whitespace-nowrap border-t border-paper-line px-2.5 pt-2 text-sm">
                    <Link
                      to="/magazin"
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-zinc-900 hover:text-amber-700"
                    >
                      <Icon name="bag" className="w-4 h-4 text-amber-600" />
                      Magazin online · prețuri fixe
                    </Link>
                    <Link
                      to="/servicii"
                      hash="taiere-laser-lemn"
                      activeOptions={{ includeHash: true }}
                      className="inline-flex min-h-11 items-center font-medium text-zinc-700 hover:text-amber-700"
                    >
                      Tăiere laser lemn și MDF
                    </Link>
                    <Link
                      to="/servicii"
                      className="ml-auto inline-flex min-h-11 items-center gap-1 font-semibold text-amber-700 hover:text-amber-800"
                    >
                      Toate serviciile și prețurile
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>

              {pageLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  activeProps={{ className: navLinkActive }}
                  inactiveProps={{ className: navLinkIdle }}
                  className={navLink}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="hidden items-center gap-4 lg:flex">
              <CartLink />
              <a
                href={PHONE_HREF}
                className="hidden min-h-10 items-center gap-2 rounded-lg text-[15px] font-semibold text-white transition-colors hover:text-amber-300 xl:inline-flex"
              >
                <Icon name="phone" className="w-4 h-4 text-amber-400" />
                {PHONE_DISPLAY}
              </a>
              <a
                href={whatsappHref(pageMessage)}
                target="_blank"
                rel="noopener"
                className={buttonClass('primary', 'sm')}
              >
                <WhatsAppIcon className="w-4 h-4" />
                WhatsApp
              </a>
            </div>

            <div className="flex items-center gap-1 lg:hidden">
              <CartLink />
              <a
                href={whatsappHref(pageMessage)}
                target="_blank"
                rel="noopener"
                aria-label="Scrieți-ne pe WhatsApp"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-amber-400 transition-colors hover:bg-white/10 active:bg-white/15"
              >
                <WhatsAppIcon className="w-6 h-6" />
              </a>
              <button
                type="button"
                onClick={() => setMobileOpen((open) => !open)}
                aria-label={mobileOpen ? 'Închideți meniul' : 'Deschideți meniul'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white transition-colors hover:bg-white/10 active:bg-white/15"
              >
                {/* Both icons share one box and turn into each other. */}
                <span className="relative block h-6 w-6">
                  {(['menu', 'close'] as const).map((name) => (
                    <Icon
                      key={name}
                      name={name}
                      strokeWidth={2}
                      className={`absolute inset-0 h-6 w-6 transition-[opacity,rotate] duration-200 ${
                        (name === 'close') === mobileOpen
                          ? 'opacity-100'
                          : `opacity-0 ${name === 'close' ? '-rotate-90' : 'rotate-90'}`
                      }`}
                    />
                  ))}
                </span>
              </button>
            </div>
          </div>
        </Container>
        {/* Scroll progress, cut along the bottom edge (app.css). */}
        <span
          aria-hidden="true"
          className="scroll-line pointer-events-none absolute inset-x-0 -bottom-px h-0.5 bg-gradient-to-r from-amber-400 to-orange-500"
        />
      </header>

      {/* The list scrolls; WhatsApp and the phone stay docked under it, in
          reach of the thumb on every screen height. */}
      <nav
        id="mobile-menu"
        aria-label="Meniu mobil"
        data-placement="mobile-menu"
        onClickCapture={closeOnLink}
        inert={!mobileOpen}
        className={`fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col bg-slate-900 lg:hidden ${
          mobileOpen
            ? 'visible translate-y-0 opacity-100 transition-[opacity,translate] duration-200 ease-out'
            : 'invisible -translate-y-2 opacity-0 transition-[opacity,translate,visibility] duration-150 ease-in'
        }`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <Container className="py-3">
            <Link
              to="/magazin"
              activeProps={{ className: '!bg-amber-400/20' }}
              className="menu-row flex min-h-16 items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-2 transition-colors hover:bg-amber-400/15 active:bg-amber-400/20"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-slate-950">
                <Icon name="bag" className="w-6 h-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-white">Magazin online</span>
                <span className="block text-sm text-amber-200">
                  Comandați direct, de la {formatLei(SHOP_MIN_PRICE)}
                </span>
              </span>
              <Icon name="chevronRight" className="w-5 h-5 text-amber-400" />
            </Link>

            <ul aria-label="Produse" className="mt-2 sm:grid sm:grid-cols-2 sm:gap-x-6">
              {products.map((product, index) => (
                <li
                  key={product.to}
                  className="menu-row border-b border-white/[0.08]"
                  style={{ '--row': index + 1 } as React.CSSProperties}
                >
                  <Link
                    to={product.to}
                    activeProps={{ className: 'bg-white/10' }}
                    className="group flex min-h-[3.875rem] items-center gap-3 rounded-lg py-1.5 pr-2 transition-colors hover:bg-white/5 active:bg-white/10"
                  >
                    <Thumb product={product} show={menusUsed} className="h-12 w-12 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block leading-snug font-semibold text-white">
                        {product.label}
                      </span>
                      <span className="block text-sm leading-snug text-zinc-400">
                        {product.hint}
                        <SeasonBadge product={product} />
                      </span>
                    </span>
                    <Icon name="chevronRight" className="w-5 h-5 shrink-0 text-zinc-500" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/servicii"
              hash="taiere-laser-lemn"
              activeOptions={{ includeHash: true }}
              className="menu-row flex min-h-12 items-center gap-2 rounded-lg px-1 font-medium text-zinc-200 transition-colors hover:bg-white/5 active:bg-white/10"
              style={{ '--row': 7 } as React.CSSProperties}
            >
              <Icon name="squares" className="w-5 h-5 text-amber-400" />
              Tăiere laser lemn și MDF
            </Link>

            <ul
              className="menu-row mt-1 grid grid-cols-2 gap-2 min-[400px]:grid-cols-[repeat(4,auto)]"
              style={{ '--row': 8 } as React.CSSProperties}
            >
              {/* The shop has its own card at the top. */}
              {pageLinks
                .filter((link) => link.to !== '/magazin')
                .map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      activeProps={{ className: '!text-amber-300 !bg-white/15' }}
                      className="flex min-h-11 items-center justify-center rounded-xl bg-white/[0.06] px-2 text-sm font-medium text-zinc-100 transition-colors active:bg-white/10"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
            </ul>
            <p className="mt-4 text-center text-sm text-balance text-zinc-400">
              <span className="font-semibold text-zinc-300">Program:</span> {HOURS_SHORT}
            </p>
          </Container>
        </div>

        {/* While the cookie banner is open it covers the bottom of the screen:
            the extra padding lifts the buttons above it. */}
        <div className="shrink-0 border-t border-white/10 bg-slate-900 pb-[calc(0.625rem+env(safe-area-inset-bottom))] [html[data-consent=pending]_&]:pb-[calc(8.75rem+env(safe-area-inset-bottom))] sm:[html[data-consent=pending]_&]:pb-[calc(7rem+env(safe-area-inset-bottom))]">
          <Container className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 pt-2.5">
            <a
              href={whatsappHref(pageMessage)}
              target="_blank"
              rel="noopener"
              className={buttonClass('primary', 'md')}
            >
              <WhatsAppIcon className="w-5 h-5" />
              Scrieți-ne pe WhatsApp
            </a>
            <a
              href={PHONE_HREF}
              aria-label={`Sunați: ${PHONE_DISPLAY}`}
              className={buttonClass('outlineDark', 'md', 'w-14 px-0! sm:w-auto sm:px-5!')}
            >
              <Icon name="phone" className="w-5 h-5" />
              <span className="hidden sm:inline">{PHONE_DISPLAY}</span>
            </a>
          </Container>
        </div>
      </nav>
    </>
  )
}
