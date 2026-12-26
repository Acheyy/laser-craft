import { Link, useRouterState } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { buttonClass } from '~/components/ui'
import { PHONE_HREF, formatLei, whatsappHref } from '~/data/business'
import { whatsappMessageFor } from '~/data/products'
import { cartCount, cartTotal, useCart } from '~/utils/cart'

// Always-reachable contact on phones. It slides in once the hero (which has
// the same two buttons) is scrolled away, and is hidden by app.css while the
// menu or the cookie banner is open. Where the hero's buttons come after its
// pictures (data-hero-actions), it is there from the start and only yields
// while they are on the screen.
//
// Where pieces are added to the cart (the shop, the gifts page), once there is
// something in it, the cart becomes the main button and the bar shows straight
// away: the next step there is sending the order, not finding the contact
// buttons.
const HEADER_PX = 64
const BAR_PX = 64

export function MobileActionBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const cart = useCart()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const actions = document.querySelector('[data-hero-actions]')?.getBoundingClientRect()
      setScrolled(
        actions
          ? actions.bottom < HEADER_PX || actions.top > window.innerHeight - BAR_PX
          : window.scrollY > 480,
      )
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  // Both pages end in their own send button.
  if (pathname === '/contact' || pathname === '/cos') return null

  const message = whatsappMessageFor(pathname)
  const count = cartCount(cart)
  const showCart =
    count > 0 &&
    (pathname === '/magazin' ||
      pathname.startsWith('/magazin/') ||
      pathname === '/cadouri-personalizate' ||
      pathname === '/gravura-laser-craiova')
  const visible = scrolled || showCart

  return (
    <aside
      aria-label={showCart ? 'Coșul și contact rapid' : 'Contact rapid'}
      data-mobile-bar
      data-placement="sticky-bar"
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-slate-900/95 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-200 lg:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      {showCart ? (
        <div className="mx-auto grid max-w-md grid-cols-[minmax(0,1fr)_auto] gap-2">
          {/* The WhatsApp gradient: the cart ends in the WhatsApp order, so
              it is the same action one step earlier. Two lines, so a
              three-digit total still fits beside WhatsApp on a 360px phone. */}
          <Link
            to="/cos"
            className={buttonClass('primary', 'md', 'px-3!')}
          >
            <Icon name="bag" className="w-5 h-5 shrink-0" />
            <span className="min-w-0 text-left leading-tight">
              <span className="block">Coșul</span>
              {/* Below 360px only the total fits; the ellipsis guards
                  four-digit totals. */}
              <span className="block overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium tabular-nums">
                <span className="max-[359px]:hidden">{`${count}\u00a0buc. · `}</span>
                {formatLei(cartTotal(cart))}
              </span>
            </span>
          </Link>
          <a
            href={whatsappHref(message)}
            target="_blank"
            rel="noopener"
            className={buttonClass('outlineDark', 'md', 'px-4!')}
          >
            <WhatsAppIcon className="w-5 h-5 shrink-0" />
            WhatsApp
          </a>
        </div>
      ) : (
        <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
          <a
            href={whatsappHref(message)}
            target="_blank"
            rel="noopener"
            className={buttonClass('primary', 'md')}
          >
            <WhatsAppIcon className="w-5 h-5 shrink-0" />
            WhatsApp
          </a>
          <a href={PHONE_HREF} className={buttonClass('outlineDark', 'md')}>
            <Icon name="phone" className="w-5 h-5" />
            Sunați
          </a>
        </div>
      )}
    </aside>
  )
}
