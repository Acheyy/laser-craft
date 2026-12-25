import { Link, useLinkProps } from '@tanstack/react-router'
import type * as React from 'react'
import { useEffect, useState } from 'react'
import { Icon } from '~/components/Icon'
import { Container } from '~/components/ui'
import { formatLei } from '~/data/business'
import { type ShopCategoryId, shopCategories, shopProductsIn } from '~/data/shop'
import { cartCount, cartTotal, useCart } from '~/utils/cart'

// Category bar of /magazin, pinned under the header while the products scroll
// past. Plain anchor links, so it works without JavaScript; the script only
// marks the category in view. From lg it also shows the cart total (phones
// have the cart in the bottom bar).
export function ShopBar() {
  const [active, setActive] = useState<ShopCategoryId | null>(null)
  const cart = useCart()
  const count = cartCount(cart)

  useEffect(() => {
    // The category crossing a thin line a third of the way down the screen,
    // but always below this bar, where the category links land.
    const sections = shopCategories
      .map(({ id }) => document.getElementById(id))
      .filter((section) => section !== null)
    const inBand = new Set<string>()
    let observer: IntersectionObserver | undefined
    const observe = () => {
      observer?.disconnect()
      inBand.clear()
      const line = Math.max(Math.round(window.innerHeight * 0.33), 120)
      observer = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (isIntersecting) inBand.add(target.id)
            else inBand.delete(target.id)
          }
          // Two can touch the line at a boundary: the lower one counts.
          setActive(shopCategories.filter(({ id }) => inBand.has(id)).pop()?.id ?? null)
        },
        {
          rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 8)}px 0px`,
        },
      )
      for (const section of sections) observer.observe(section)
    }
    observe()
    window.addEventListener('resize', observe)
    return () => {
      window.removeEventListener('resize', observe)
      observer?.disconnect()
    }
  }, [])

  return (
    <div className="sticky top-16 z-30 border-b border-paper-line bg-white">
      <Container className="flex items-center justify-between gap-6">
        <nav aria-label="Categorii" className="-mx-2 min-w-0 sm:-mx-3">
          <ul className="flex overflow-x-auto [scrollbar-width:none]">
            {shopCategories.map(({ id, short }) => (
              <li key={id} className="shrink-0">
                <CategoryLink id={id} active={active === id}>
                  {short}
                  <span className="text-xs font-medium text-zinc-500 max-[359px]:hidden sm:text-sm">
                    {shopProductsIn(id).length}
                    <span className="sr-only"> produse</span>
                  </span>
                </CategoryLink>
              </li>
            ))}
          </ul>
        </nav>
        {count > 0 && (
          <Link
            to="/cos"
            className="hidden min-h-10 shrink-0 items-center gap-2 rounded-lg px-2 text-[15px] font-semibold text-zinc-900 transition-colors hover:text-amber-800 lg:inline-flex"
          >
            <Icon name="bag" className="h-5 w-5 text-amber-600" />
            <span className="tabular-nums">
              Coșul: {count}&nbsp;buc. · {formatLei(cartTotal(cart))}
            </span>
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        )}
      </Container>
    </div>
  )
}

// useLinkProps instead of <Link>: the router puts aria-current="page" on the
// link whose hash is in the address bar, after the caller's own props. These
// are places on this page, and the one marked is the one in view.
function CategoryLink({
  id,
  active,
  children,
}: {
  id: ShopCategoryId
  active: boolean
  children: React.ReactNode
}) {
  const props = useLinkProps({
    to: '/magazin',
    hash: id,
    className:
      "relative flex min-h-12 items-center gap-1.5 px-2 text-sm font-semibold whitespace-nowrap text-zinc-600 transition-colors after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-amber-500 after:transition-transform after:duration-300 after:ease-out after:content-[''] hover:text-zinc-900 focus-visible:shadow-[inset_0_0_0_4px_var(--color-slate-900)]! focus-visible:outline-offset-[-2px]! aria-[current=true]:text-zinc-900 aria-[current=true]:after:scale-x-100 sm:px-3 sm:text-base sm:after:inset-x-3",
  })
  return (
    <a {...props} aria-current={active ? 'true' : undefined}>
      {children}
    </a>
  )
}
