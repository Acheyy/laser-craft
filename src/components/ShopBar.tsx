import { Link } from '@tanstack/react-router'
import { Icon } from '~/components/Icon'
import { SectionBar } from '~/components/SectionBar'
import { formatLei } from '~/data/business'
import { shopCategories, shopProductsIn } from '~/data/shop'
import { cartCount, cartTotal, useCart } from '~/utils/cart'

const sections = shopCategories.map(({ id, short }) => ({
  id,
  label: short,
  count: shopProductsIn(id).length,
}))

// Category bar of /magazin. From lg it also shows the cart total (phones have
// the cart in the bottom bar).
export function ShopBar() {
  const cart = useCart()
  const count = cartCount(cart)
  return (
    <SectionBar page="/magazin" sections={sections} unit="produse">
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
    </SectionBar>
  )
}
