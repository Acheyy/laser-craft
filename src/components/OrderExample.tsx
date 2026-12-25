import { linkedShopProduct } from '~/data/shop'
import { type CartItem, orderMessage } from '~/utils/cart'

// The message a cart turns into, written by the same function /cos uses, so
// the example can't drift from the real one.
function line(slug: string, text: string, quantity: number): CartItem {
  return { key: `${slug}-${text}`, slug, text, quantity, product: linkedShopProduct(slug)! }
}

const message = orderMessage(
  [
    line('breloc-cu-nume', 'Maria', 2),
    line('breloc-cu-nume', 'Andrei', 1),
    line('decor-love-pisici', '', 1),
  ],
  { delivery: 'ridicare', name: '', city: '', note: '' },
)

export function OrderExample({ className = '' }: { className?: string }) {
  return (
    <figure className={className}>
      <div className="relative rounded-2xl rounded-tr-sm bg-[#d9fdd3] p-4 text-[15px] leading-relaxed text-zinc-900 shadow-lg shadow-zinc-900/10 sm:p-6">
        <p className="[overflow-wrap:anywhere] whitespace-pre-line">{message}</p>
      </div>
      <figcaption className="mt-3 text-sm text-zinc-600">
        Exemplu de mesaj, scris automat din coș. Îl puteți modifica înainte să îl trimiteți.
      </figcaption>
    </figure>
  )
}
