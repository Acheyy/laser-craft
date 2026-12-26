import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { Icon } from '~/components/Icon'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { Section, SectionHeader, buttonClass } from '~/components/ui'
import { SHOW_CHRISTMAS_PROMO, formatLei } from '~/data/business'
import { type ShopProduct, linkedShopProduct, minPriceIn } from '~/data/shop'

const globesFrom = formatLei(minPriceIn('craciun'))
const keychainsFrom = formatLei(minPriceIn('brelocuri'))
// Christmas first while the promo is on, like the shop itself.
const offer = SHOW_CHRISTMAS_PROMO
  ? `Globuri de Crăciun de la ${globesFrom}, brelocuri de la ${keychainsFrom}`
  : `Brelocuri de la ${keychainsFrom}, globuri de Crăciun de la ${globesFrom}`

const shelf = (
  SHOW_CHRISTMAS_PROMO
    ? [
        'glob-craciun-lemn-cu-nume',
        'glob-craciun-sat-de-iarna',
        'glob-craciun-fericit',
        'breloc-cu-nume',
        'decor-mama-si-copil',
        'icoana-decorativa',
      ]
    : [
        'breloc-cu-nume',
        'decor-love-pisici',
        'breloc-inima-geometrica',
        'icoana-decorativa',
        'breloc-os-caine',
        'decor-mama-si-copil',
      ]
).map((slug) => linkedShopProduct(slug)!)

// The fixed-price shop, right under the tiles that lead to the made-to-order
// pages. Phones and tablets show three per row, desktop all six in one.
export function ShopShelf() {
  return (
    <Section tone="muted" className="pt-10! sm:pt-14!">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        {/* Not "cu numele dorit": the 7-lei keychain takes no name. */}
        <SectionHeader
          title="Magazin online"
          intro={`${offer} – prețuri fixe, comandați direct din magazin.`}
          className="mb-0! sm:mb-0!"
        />
        {/* Dark: the gradient stays for WhatsApp. */}
        <Link to="/magazin" className={buttonClass('dark', 'md', 'shrink-0 self-start lg:self-auto')}>
          Intrați în magazin
          <Icon name="arrowRight" className="w-5 h-5" />
        </Link>
      </div>

      <ul className="mt-7 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6">
        {shelf.map((product) => (
          <li key={product.slug}>
            <ShelfItem product={product} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

// Named by its name and price; the photo alt stays readable in browse mode.
export function ShelfItem({
  product,
  sizes = '(min-width: 1280px) 186px, (min-width: 1024px) 15vw, (min-width: 640px) 31vw, 46vw',
}: {
  product: ShopProduct
  sizes?: string
}) {
  const nameId = useId()
  const priceId = useId()
  return (
    <Link
      to="/magazin/$slug"
      params={{ slug: product.slug }}
      aria-labelledby={`${nameId} ${priceId}`}
      className="group flex h-full flex-col rounded-xl"
    >
      <div className="aspect-square overflow-hidden rounded-xl bg-slate-900 sm:aspect-[4/5]">
        <ResponsiveImage
          name={product.image}
          alt={product.alt}
          sizes={sizes}
          className="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.06]"
        />
      </div>
      <h3
        id={nameId}
        className="mt-3 text-[15px] leading-snug font-semibold text-zinc-900 group-hover:text-amber-800"
      >
        {product.name}
      </h3>{' '}
      <p id={priceId} className="mt-auto pt-1.5 font-display text-xl leading-tight font-bold text-zinc-900">
        {formatLei(product.price)}
      </p>
    </Link>
  )
}
