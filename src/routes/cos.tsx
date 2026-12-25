import { Link, createFileRoute } from '@tanstack/react-router'
import * as React from 'react'
import { flushSync } from 'react-dom'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { PageHero } from '~/components/PageHero'
import { QuantityStepper } from '~/components/QuantityStepper'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { NameDialog, midSentence, productMeta } from '~/components/Shop'
import { ShelfItem } from '~/components/ShopShelf'
import { Container, buttonClass, textLink } from '~/components/ui'
import {
  EMAIL,
  RESPONSE_TIME,
  SHOW_CHRISTMAS_PROMO,
  WHATSAPP_CHAT_HREF,
  emailHref,
  formatLei,
  whatsappHref,
} from '~/data/business'
import {
  SHOP_MIN_PRICE,
  SHOP_OG_IMAGE,
  type ShopProduct,
  formatPrice,
  shopCategories,
  shopProductsIn,
} from '~/data/shop'
import { trackEvent } from '~/utils/analytics'
import {
  type CartGroup,
  type CartItem,
  DETAILS_KEY,
  MAX_QUANTITY,
  type OrderDetails,
  cartCount,
  cartTotal,
  clearCart,
  groupByProduct,
  missingText,
  normalizeText,
  orderMessage,
  removeFromCart,
  restoreCart,
  restoreLine,
  setQuantity,
  setText,
  trackCartEvent,
  useCart,
} from '~/utils/cart'
import { copyText } from '~/utils/clipboard'
import { focusTarget } from '~/utils/focus'
import { seo } from '~/utils/seo'

// The cart shows only what this browser saved, so it stays out of the index
// (and out of public/sitemap.xml).
export const Route = createFileRoute('/cos')({
  component: CartPage,
  head: () => {
    const head = seo({
      title: 'Coșul de cumpărături | LaserCraft',
      description:
        'Produsele alese din magazinul LaserCraft. Trimiteți comanda pe WhatsApp într-un singur mesaj.',
      path: '/cos',
      image: SHOP_OG_IMAGE,
    })
    return { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex' }] }
  },
})

const EMAIL_SUBJECT = 'Comandă din magazin - LaserCraft'

// Delivery, name and notes survive a reload, like the cart itself.
const EMPTY_DETAILS: OrderDetails = { delivery: 'curier', name: '', city: '', note: '' }

const deliveryOptions: Array<{
  value: OrderDetails['delivery']
  label: string
  place: string
  // In the phone bar, under the total
  short: string
}> = [
  { value: 'curier', label: 'Prin curier', place: 'în toată România', short: 'prin curier' },
  { value: 'ridicare', label: 'Ridicare', place: 'din Craiova', short: 'ridicare' },
]

// No documented limit for wa.me texts; past about 2000 characters of URL some
// apps are reported to cut the message, so the page points to "Copiați
// comanda" instead of shortening the order.
const LONG_WHATSAPP_URL = 2000

// A malformed or older entry falls back field by field.
function readDetails(): OrderDetails {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(DETAILS_KEY) ?? 'null')
    if (!saved || typeof saved !== 'object') return EMPTY_DETAILS
    const { delivery, name, city, note } = saved as Record<string, unknown>
    const text = (value: unknown) => (typeof value === 'string' ? value : '')
    return {
      delivery: delivery === 'ridicare' ? 'ridicare' : 'curier',
      name: text(name),
      city: text(city),
      note: text(note),
    }
  } catch {
    return EMPTY_DETAILS
  }
}

const isEmptyDetails = (details: OrderDetails) =>
  details.delivery === EMPTY_DETAILS.delivery &&
  !details.name.trim() &&
  !details.city.trim() &&
  !details.note.trim()

// An untouched form leaves nothing behind: emptying the cart resets the
// details, so the buyer's name and notes don't stay in a shared browser.
function saveDetails(details: OrderDetails) {
  try {
    if (isEmptyDetails(details)) localStorage.removeItem(DETAILS_KEY)
    else localStorage.setItem(DETAILS_KEY, JSON.stringify(details))
  } catch {
    // Private mode or a full quota: the details still work for this visit.
  }
}

// Cart keys include the text, so committing a new name renames the line. Rows
// are keyed by an id that survives the rename: the row keeps its DOM, focus
// stays in the field, and a tap that caused the blur (on "+") still lands.
function useLineIds() {
  const ids = React.useRef(new Map<string, number>())
  const last = React.useRef(0)
  const idOf = (key: string) => {
    let id = ids.current.get(key)
    if (id === undefined) {
      id = ++last.current
      ids.current.set(key, id)
    }
    return id
  }
  const rename = (from: string, to: string) => {
    ids.current.set(to, idOf(from))
    ids.current.delete(from)
  }
  return { idOf, rename }
}

// Ids carry a number, never the typed text.
const textFieldId = (lineId: number) => `cos-text-${lineId}`
const removeButtonId = (lineId: number) => `cos-elimina-${lineId}`
const PRODUCTS_ID = 'cos-produse'

const CAPPED = `Maximum ${MAX_QUANTITY} de bucăți din același model.`

type AddName = (product: ShopProduct, event: React.MouseEvent<HTMLElement>) => void

// "Glob de Crăciun personalizat cu nume, Maria": tells apart two lines of the
// same product in the button and stepper names. An empty optional text reads
// "ca în poză („Craiova 26”)", as in the message.
function lineLabel(item: CartItem) {
  const { name, personalization: field } = item.product
  if (item.text) return `${name}, ${item.text}`
  return field && !field.required ? `${name}, ca în poză („${field.example}”)` : name
}

// border-field-line: the border is all that marks an empty white field on a
// white card, so it needs 3:1 against white (app.css).
const fieldClass =
  'min-h-11 rounded-xl border border-field-line bg-white px-3 py-2 text-base text-zinc-900 placeholder:text-zinc-500 transition-colors hover:border-zinc-600 aria-[invalid=true]:border-red-600'
const inputClass = `mt-1.5 block w-full ${fieldClass}`
const labelClass = 'block text-sm font-semibold text-zinc-900'
const blockTitle = 'text-xl font-bold text-zinc-900 sm:text-2xl'

function Optional() {
  return <span className="font-normal text-zinc-500"> (opțional)</span>
}

// What was just taken out, kept in memory so it can be put back: one line with
// its place in the cart, or the whole cart (item null), and the order details,
// which an emptied cart resets.
type Removed = {
  item: CartItem | null
  index: number
  cart: CartItem[]
  details: OrderDetails
}

function CartPage() {
  const items = useCart()
  // The server and the hydration render see an empty cart (it lives in
  // localStorage). A placeholder stands in until mounted, so a visitor with
  // a full cart never sees "Coșul este gol" flash first.
  const [mounted, setMounted] = React.useState(false)
  const [details, setDetails] = React.useState(EMPTY_DETAILS)
  // How the visitor emptied the cart here: the empty state then takes focus
  // (not when another tab empties it) and thanks for a sent order.
  const [emptied, setEmptied] = React.useState<'cleared' | 'sent' | null>(null)
  const [removed, setRemoved] = React.useState<Removed | null>(null)
  const [announcement, setAnnouncement] = React.useState('')
  const [naming, setNaming] = React.useState<ShopProduct | null>(null)
  // The line just put back: its remove button takes focus. The object is new
  // each time, so the same line can come back twice.
  const [restored, setRestored] = React.useState<{ key: string } | null>(null)
  // The name window: the button that opened it, and the order as it was
  const windowFrom = React.useRef<{
    opener: HTMLElement
    cart: CartItem[]
    details: OrderDetails
  } | null>(null)
  const tapGuard = useTapGuard()

  React.useEffect(() => {
    setDetails(readDetails())
    setMounted(true)
  }, [])

  React.useEffect(() => {
    if (mounted) saveDetails(details)
  }, [mounted, details])

  const viewTracked = React.useRef(false)
  React.useEffect(() => {
    if (!mounted || viewTracked.current) return
    viewTracked.current = true
    if (items.length) trackCartEvent('view_cart', items)
  }, [mounted, items])

  // The cart is empty now: the undo keeps what was in it, in memory only.
  const reset = (undoable: Removed, how: 'cleared' | 'sent') => {
    setRemoved(undoable)
    setRestored(null)
    setDetails(EMPTY_DETAILS)
    setEmptied(how)
    setAnnouncement('')
  }

  const undo = () => {
    if (!removed) return
    const { item, index, cart } = removed
    if (item) restoreLine(item, index)
    else restoreCart(cart)
    // Only a cart emptied by this very removal had its details reset.
    if (cart.length === 1 || !item) setDetails(removed.details)
    setRestored({ key: (item ?? cart[0]).key })
    setRemoved(null)
    setEmptied(null)
    setAnnouncement(
      item ? `Ați pus înapoi în coș: ${lineLabel(item)}.` : 'Ați pus produsele înapoi în coș.',
    )
  }

  return (
    <>
      <PageHero
        compact
        crumbs={[{ label: 'Magazin', to: '/magazin' }, { label: 'Coș' }]}
        title="Coșul de cumpărături"
        intro={
          <p>
            Trimiteți toată comanda într-un singur mesaj, gata scris. Pe site nu
            se plătește nimic.
          </p>
        }
        actions={false}
      />

      <section className="bg-paper py-6 sm:py-10 lg:py-14" onClickCapture={tapGuard.filter}>
        <Container>
          {!mounted ? (
            <CartPlaceholder />
          ) : items.length ? (
            <CartContents
              items={items}
              details={details}
              removed={removed}
              restored={restored}
              onRestoredFocus={() => setRestored(null)}
              onRemoved={(item, index) => {
                const undoable = { item, index, cart: items, details }
                if (items.length === 1) reset(undoable, 'cleared')
                else setRemoved(undoable)
              }}
              onUndo={undo}
              rememberTap={tapGuard.remember}
              onDetails={(change) => setDetails((current) => ({ ...current, ...change }))}
              // Details belong to this cart: they go with it (see saveDetails).
              onEmptied={(how) => {
                clearCart()
                reset({ item: null, index: 0, cart: items, details }, how)
              }}
              onAddName={(product, event) => {
                windowFrom.current = { opener: event.currentTarget, cart: items, details }
                // Synchronous, see NameDialog
                flushSync(() => setNaming(product))
              }}
              announce={setAnnouncement}
            />
          ) : (
            <EmptyCart
              emptied={emptied}
              undo={
                removed && (
                  <UndoStrip
                    item={removed.item}
                    withProduct
                    onUndo={(event) => {
                      tapGuard.remember(event)
                      undo()
                    }}
                  />
                )
              }
            />
          )}
          {/* Rendered from the start: a live region only announces changes. */}
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </Container>
      </section>
      <NameDialog
        inCart
        product={naming}
        onClose={() => {
          setNaming(null)
          const from = windowFrom.current
          windowFrom.current = null
          if (!from) return
          // The last name was taken out in the window: the same as emptying
          // the cart here.
          if (!items.length) {
            reset({ item: null, index: 0, cart: from.cart, details: from.details }, 'cleared')
            return
          }
          // Safari doesn't focus a tapped button, so it can't return focus to
          // it either. If the button went with its product, the list takes it.
          requestAnimationFrame(() => {
            if (document.activeElement !== document.body) return
            const heading = document.getElementById(PRODUCTS_ID)
            if (from.opener.isConnected) from.opener.focus({ preventScroll: true })
            else if (heading) focusTarget(heading)
          })
        }}
      />
    </>
  )
}

// Removing, undoing and "Alegeți livrarea" put something else under the
// finger, and the second half of a double tap would press it (a product link,
// "Trimiteți pe WhatsApp"). A click in the same spot within 0.6 s of one of
// those is dropped. Keyboard clicks (detail 0) always count.
function useTapGuard() {
  const last = React.useRef({ time: 0, x: 0, y: 0 })
  return {
    remember: (event: React.MouseEvent) => {
      if (event.detail > 0) {
        last.current = { time: Date.now(), x: event.clientX, y: event.clientY }
      }
    },
    filter: (event: React.MouseEvent) => {
      const { time, x, y } = last.current
      if (
        event.detail > 0 &&
        Date.now() - time < 600 &&
        Math.hypot(event.clientX - x, event.clientY - y) < 40
      ) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
  }
}

// Same outline as the cart, so the page doesn't jump when it fills in.
function CartPlaceholder() {
  const block = 'animate-pulse rounded-2xl bg-white ring-1 ring-inset ring-paper-line'
  return (
    <>
      <p className="sr-only">Se încarcă coșul.</p>
      <div aria-hidden="true" className={cartGrid}>
        <div className="space-y-3">
          <div className="h-8 w-56 rounded-lg bg-zinc-200/60" />
          <div className={`h-52 ${block}`} />
          <div className={`h-28 ${block}`} />
        </div>
        <div className={`h-[49rem] sm:h-[44rem] lg:row-span-2 ${block}`} />
      </div>
    </>
  )
}

// Products, then the order card; from lg the card is a column of its own.
const cartGrid =
  'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-12 xl:grid-cols-[minmax(0,1fr)_27rem] xl:gap-x-14'

function CartContents({
  items,
  details,
  removed,
  restored,
  onRestoredFocus,
  onRemoved,
  onUndo,
  rememberTap,
  onDetails,
  onEmptied,
  onAddName,
  announce,
}: {
  items: CartItem[]
  details: OrderDetails
  removed: Removed | null
  restored: { key: string } | null
  onRestoredFocus: () => void
  onRemoved: (item: CartItem, index: number) => void
  onUndo: () => void
  rememberTap: (event: React.MouseEvent) => void
  onDetails: (change: Partial<OrderDetails>) => void
  onEmptied: (how: 'cleared' | 'sent') => void
  onAddName: AddName
  announce: (message: string) => void
}) {
  const { idOf, rename } = useLineIds()
  const total = cartTotal(items)
  const order = useOrder(items, details, idOf, { announce, rememberTap })
  // Rows added from now on fade in; the ones the page opened with don't.
  const settled = React.useRef(false)
  React.useEffect(() => {
    settled.current = true
  }, [])
  // The line two equal names were merged into, when together they passed the
  // limit: some pieces were dropped, and the row says so.
  const [capped, setCapped] = React.useState('')

  const changeQuantity = (item: CartItem, quantity: number) => {
    if (quantity === item.quantity) return
    setCapped('')
    setQuantity(item.key, quantity)
    const next = total + (quantity - item.quantity) * item.product.price
    announce(`Cantitate: ${quantity}. Total produse: ${formatLei(next)}.`)
  }

  // keepFocus: the edit ended with Enter, or with focus moving to another
  // control of the same row (Tab to "−"). A merge removes that row, so focus
  // goes to the merged line's field instead of falling back to <body>.
  const commitText = (item: CartItem, text: string, keepFocus: boolean) => {
    const nextKey = setText(item.key, text)
    if (!nextKey || nextKey === item.key) return
    setCapped('')
    // `items` is still the cart from before the change: a key already in it
    // means the text matched another line of the product, which took this
    // one's pieces.
    const other = items.find((i) => i.key === nextKey)
    if (other) {
      const over = other.quantity + item.quantity > MAX_QUANTITY
      if (over) setCapped(nextKey)
      announce(
        `„${normalizeText(text)}” era deja în coș: am adunat bucățile pe un singur rând.${
          over ? ` ${CAPPED}` : ''
        }`,
      )
      if (keepFocus) document.getElementById(textFieldId(idOf(nextKey)))?.focus()
    } else {
      rename(item.key, nextKey)
    }
  }

  // The removed row is replaced by a strip with "Puneți înapoi", which takes focus:
  // the visitor stays in the same place, and Tab goes on to the next row. An
  // emptied cart hands focus to the empty state.
  const undoButton = React.useRef<HTMLButtonElement>(null)
  const remove = (item: CartItem, event: React.MouseEvent) => {
    rememberTap(event)
    setCapped('')
    const emptied = items.length === 1
    flushSync(() => {
      onRemoved(item, items.indexOf(item))
      removeFromCart(item.key)
    })
    if (emptied) return
    undoButton.current?.focus({ preventScroll: true })
    announce(
      `Ați scos din coș: ${lineLabel(item)}. Total produse: ${formatLei(
        total - item.quantity * item.product.price,
      )}.`,
    )
  }

  React.useEffect(() => {
    if (!restored) return
    document.getElementById(removeButtonId(idOf(restored.key)))?.focus()
    onRestoredFocus()
  }, [restored])

  // The removed line keeps its place among the rows (not when the same text is
  // back in the cart).
  const ghost =
    removed?.item && !items.some((i) => i.key === removed.item?.key) ? removed.item : null
  const shown =
    removed && ghost
      ? [...items.slice(0, removed.index), ghost, ...items.slice(removed.index)]
      : items

  return (
    <div className={cartGrid}>
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        <h2 id={PRODUCTS_ID} className={blockTitle}>
          Produsele din coș
        </h2>
        <ul className="mt-3 space-y-3 sm:mt-4">
          {groupByProduct(shown).map((group) => (
            <GroupCard
              key={group.product.slug}
              group={group}
              ghostKey={ghost?.key}
              undo={(withProduct) => (
                <UndoStrip
                  ref={undoButton}
                  item={ghost}
                  withProduct={withProduct}
                  onUndo={(event) => {
                    rememberTap(event)
                    onUndo()
                  }}
                />
              )}
              idOf={idOf}
              settled={settled}
              capped={capped}
              onQuantity={changeQuantity}
              onText={commitText}
              onRemove={remove}
              onAddName={onAddName}
            />
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6">
          <Link to="/magazin" className={`inline-flex min-h-11 items-center gap-1.5 ${textLink}`}>
            <Icon name="arrowRight" className="w-4 h-4 rotate-180" />
            Continuați cumpărăturile
          </Link>
          <ClearCart onClear={() => onEmptied('cleared')} />
        </div>
      </div>

      <div className="min-w-0 lg:sticky lg:top-22 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
        <OrderCard
          items={items}
          details={details}
          onDetails={onDetails}
          order={order}
          onSent={() => onEmptied('sent')}
        />
      </div>

      <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
        <NextSteps />
      </div>

      <SendBar items={items} details={details} order={order} rememberTap={rememberTap} />
    </div>
  )
}

// --- Products --------------------------------------------------------------

// One product with all its lines: the photo, the price and the subtotal once,
// then a row per name. A product without a text has just the stepper.
function GroupCard({
  group: { product, items },
  ghostKey,
  undo,
  idOf,
  settled,
  capped,
  onQuantity,
  onText,
  onRemove,
  onAddName,
}: {
  group: CartGroup
  ghostKey?: string
  undo: (withProduct: boolean) => React.ReactNode
  idOf: (key: string) => number
  settled: React.RefObject<boolean>
  capped: string
  onQuantity: (item: CartItem, quantity: number) => void
  onText: (item: CartItem, text: string, keepFocus: boolean) => void
  onRemove: (item: CartItem, event: React.MouseEvent) => void
  onAddName: AddName
}) {
  // Fades in when it is added here, not on page load
  const [entering] = React.useState(() => settled.current)
  const labelId = React.useId()
  const field = product.personalization
  const lines = items.filter((item) => item.key !== ghostKey)
  const longest = Math.max(...lines.map((item) => item.text.length))
  if (!lines.length) return <li>{undo(true)}</li>

  const controls = (item: CartItem) => (
    <>
      <QuantityStepper
        compact
        value={item.quantity}
        onChange={(quantity) => onQuantity(item, quantity)}
        label={`Cantitate: ${lineLabel(item)}`}
        context={lineLabel(item)}
      />
      <button
        id={removeButtonId(idOf(item.key))}
        type="button"
        aria-label={`Eliminați ${lineLabel(item)} din coș`}
        onClick={(event) => onRemove(item, event)}
        className="-mr-2 inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-700"
      >
        <Icon name="trash" className="w-5 h-5" />
      </button>
    </>
  )

  return (
    <li
      className={`@container rounded-2xl border border-paper-line bg-white p-3.5 sm:p-5 ${entering ? 'cart-enter' : ''}`}
    >
      <div className="flex gap-3.5 sm:gap-5">
        {/* The name link below is the one announced; the photo only widens
            the tap area. */}
        <Link
          to="/magazin/$slug"
          params={{ slug: product.slug }}
          tabIndex={-1}
          aria-hidden="true"
          className="h-18 w-18 shrink-0 overflow-hidden rounded-xl bg-slate-900 sm:h-24 sm:w-24"
        >
          <ResponsiveImage
            name={product.image}
            alt=""
            sizes="96px"
            className="h-full w-full object-cover"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="min-w-0 leading-snug font-semibold text-zinc-900 sm:text-lg">
              <Link
                to="/magazin/$slug"
                params={{ slug: product.slug }}
                className="hover:text-amber-800"
              >
                {product.name}
              </Link>
            </h3>
            <p className="shrink-0 font-display text-xl leading-snug font-bold tabular-nums text-zinc-900 sm:text-2xl">
              <span className="sr-only">Subtotal: </span>
              {formatLei(cartTotal(lines))}
            </p>
          </div>
          <p className="mt-0.5 text-sm leading-snug text-zinc-600">{productMeta(product)}</p>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <p className="text-sm text-zinc-600">
              {formatPrice(product)}/buc.
              {field && lines.length > 1 && ` · ${cartCount(lines)}\u00a0buc.`}
            </p>
            {!field && (
              <div className="mt-1.5 ml-auto flex items-center gap-1.5">{controls(lines[0])}</div>
            )}
          </div>
        </div>
      </div>

      {field && (
        <div className="mt-3.5 border-t border-paper-line pt-3 sm:mt-5 sm:pt-4">
          <p id={labelId} className={labelClass}>
            {field.label}
            {!field.required && <Optional />}
          </p>
          {/* Wider apart while a row takes two lines, so each stepper reads
              as its own name's (same widths as in NameRow) */}
          <ul
            aria-labelledby={labelId}
            className={`mt-1.5 space-y-4 ${
              longest > 17
                ? '@min-[26rem]:space-y-2'
                : longest > 13
                  ? '@min-[20rem]:space-y-2'
                  : '@min-[17.5rem]:space-y-2'
            }`}
          >
            {items.map((item) =>
              item.key === ghostKey ? (
                <li key="scos">{undo(false)}</li>
              ) : (
                <NameRow
                  key={idOf(item.key)}
                  item={item}
                  id={textFieldId(idOf(item.key))}
                  // Tells the fields of one product apart
                  position={
                    lines.length > 1 ? `, ${lines.indexOf(item) + 1} din ${lines.length}` : ''
                  }
                  settled={settled}
                  capped={item.key === capped}
                  longest={longest}
                  onCommit={(text, keepFocus) => onText(item, text, keepFocus)}
                >
                  {controls(item)}
                </NameRow>
              ),
            )}
          </ul>
          {!field.required && (
            <p className="mt-1.5 text-sm text-zinc-600">
              Lăsați gol pentru „{field.example}”, ca în poză.
            </p>
          )}
          <button
            type="button"
            onClick={(event) => onAddName(product, event)}
            className={`mt-1 inline-flex min-h-11 items-center gap-1.5 text-[15px] ${textLink}`}
          >
            <Icon name="plus" strokeWidth={2} className="h-4 w-4" />
            {field.required ? 'Adăugați alt nume' : 'Adăugați alt text'}
            <span className="sr-only">: {product.name}</span>
          </button>
        </div>
      )}
    </li>
  )
}

// In the place of the removed row, for as long as nothing else is removed (no
// timer). The button follows the text instead of sitting at the end, where the
// remove button was: a double tap would undo the removal.
//
// `withProduct`: outside its product's card, so it names the product too.
function UndoStrip({
  item,
  withProduct,
  onUndo,
  ref,
}: {
  item: CartItem | null
  withProduct: boolean
  onUndo: (event: React.MouseEvent) => void
  ref?: React.Ref<HTMLButtonElement>
}) {
  return (
    <div className="cart-enter flex min-h-11 flex-wrap items-center gap-x-3 rounded-xl border border-dashed border-zinc-300 bg-paper px-3.5 text-left text-[15px] text-zinc-700">
      <p className="min-w-0 py-1 leading-snug [overflow-wrap:anywhere]">
        {item ? (
          <>
            Ați scos{' '}
            <span className="font-semibold text-zinc-900">
              {withProduct ? lineLabel(item) : item.text ? `„${item.text}”` : 'varianta din poză'}
            </span>
            .
          </>
        ) : (
          'Ați golit coșul.'
        )}
      </p>
      <button
        ref={ref}
        type="button"
        onClick={onUndo}
        className={`inline-flex min-h-10 shrink-0 items-center rounded-lg ${textLink}`}
      >
        {item ? 'Puneți înapoi' : 'Puneți produsele înapoi'}
        {item && <span className="sr-only"> în coș: {lineLabel(item)}</span>}
      </button>
    </div>
  )
}

// One name: the field, then the stepper and the remove button. A name must be
// readable whole before it is cut, so where one line has no room for the
// product's longest name, all its rows get two: from 14 letters on 360px
// phones, from 18 on every phone (and always below 360px). In between, a name
// is set a little smaller while it is not being edited (16px in focus: iOS
// zooms in below that).
//
// The text stays editable. It is committed on blur and on Enter. An emptied
// required name is never saved: the field goes back to the stored name, so
// the field, the cart and the message always agree.
function NameRow({
  item,
  id,
  position,
  longest,
  settled,
  capped,
  onCommit,
  children,
}: {
  item: CartItem
  id: string
  position: string
  longest: number
  settled: React.RefObject<boolean>
  capped: boolean
  onCommit: (text: string, keepFocus: boolean) => void
  children: React.ReactNode
}) {
  const field = item.product.personalization!
  const [entering] = React.useState(() => settled.current)
  const [draft, setDraft] = React.useState(item.text)
  // Follows the cart when the text changes elsewhere (another tab, a merge).
  const [shown, setShown] = React.useState(item.text)
  if (item.text !== shown) {
    setShown(item.text)
    setDraft(item.text)
  }

  // Only a line stored without its name (the ones a send is blocked for);
  // a name being retyped still has its stored one.
  const error = field.required && !normalizeText(draft) && !item.text
  const errorId = `${id}-eroare`

  const commit = (keepFocus: boolean) => {
    const clean = normalizeText(draft)
    if (field.required && !clean) {
      setDraft(item.text)
      return
    }
    setDraft(clean)
    onCommit(clean, keepFocus)
  }

  return (
    <li
      className={`flex flex-wrap items-center gap-1.5 ${entering ? 'cart-enter' : ''}`}
    >
      <input
        id={id}
        type="text"
        value={draft}
        maxLength={field.maxLength}
        placeholder={`ex.: ${field.example}`}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        enterKeyHint="done"
        aria-label={`${field.label}${position}, ${item.product.name}`}
        aria-invalid={error || undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={(event) => {
          const row = event.currentTarget.closest('li')
          const next = event.relatedTarget
          commit(next instanceof Node && !!row?.contains(next))
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit(true)
          }
        }}
        className={`${fieldClass} min-w-0 flex-1 basis-full overflow-ellipsis focus:text-base sm:text-base ${
          longest > 17
            ? '@min-[26rem]:basis-0'
            : longest > 13
              ? `@min-[20rem]:basis-0 ${item.text.length > 13 ? '@min-[20rem]:text-sm' : ''}`
              : '@min-[17.5rem]:basis-0'
        }`}
      />
      <div className="ml-auto flex shrink-0 items-center gap-1.5">{children}</div>
      {error && (
        <p id={errorId} className="basis-full text-sm font-medium text-red-700">
          Scrieți {midSentence(field.label)}.
        </p>
      )}
      {capped && <p className="basis-full text-sm font-medium text-red-700">{CAPPED}</p>}
    </li>
  )
}

// Two steps without a dialog: "Goliți coșul" turns into a question with
// "Da, goliți" and "Anulați". Escape cancels.
function ClearCart({ onClear }: { onClear: () => void }) {
  const [asking, setAsking] = React.useState(false)
  const askButton = React.useRef<HTMLButtonElement>(null)
  const cancelButton = React.useRef<HTMLButtonElement>(null)
  const returnFocus = React.useRef(false)
  const questionId = React.useId()

  React.useEffect(() => {
    if (asking) {
      cancelButton.current?.focus()
    } else if (returnFocus.current) {
      returnFocus.current = false
      askButton.current?.focus()
    }
  }, [asking])

  const cancel = () => {
    returnFocus.current = true
    setAsking(false)
  }

  if (!asking) {
    return (
      <button
        ref={askButton}
        type="button"
        onClick={() => setAsking(true)}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-red-700"
      >
        <Icon name="trash" className="w-4 h-4" />
        Goliți coșul
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-labelledby={questionId}
      onKeyDown={(event) => {
        if (event.key === 'Escape') cancel()
      }}
      className="flex flex-wrap items-center gap-x-1"
    >
      <span id={questionId} className="mr-1 text-sm font-medium text-zinc-900">
        Goliți tot coșul?
      </span>
      <button
        type="button"
        onClick={onClear}
        className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
      >
        Da, goliți
      </button>
      <button
        ref={cancelButton}
        type="button"
        onClick={cancel}
        className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
      >
        Anulați
      </button>
    </div>
  )
}

// --- Order -----------------------------------------------------------------

// Everything the send, email and copy actions share: the card and the phone
// bar both send the order.
function useOrder(
  items: CartItem[],
  details: OrderDetails,
  lineIdOf: (key: string) => number,
  {
    announce,
    rememberTap,
  }: {
    announce: (message: string) => void
    rememberTap: (event: React.MouseEvent) => void
  },
) {
  // Shown after a send was stopped, until every required name is filled in
  const [attempted, setAttempted] = React.useState(false)
  // WhatsApp was opened with this very message
  const [opened, setOpened] = React.useState('')
  const message = orderMessage(items, details)
  const missing = items.filter(missingText)

  const focusLine = (item: CartItem) =>
    document.getElementById(textFieldId(lineIdOf(item.key)))?.focus()

  // A required name still empty stops the order: the message would read
  // "ca în poză" for it.
  const ready = (event: React.MouseEvent) => {
    if (!missing.length) return true
    event.preventDefault()
    setAttempted(true)
    focusLine(missing[0])
    return false
  }

  // The link itself is the bare chat and the order is opened on click: GA4's
  // enhanced measurement reports the href of every outbound click to Google,
  // and the full link carries the whole order, names included. The cancelled
  // click is skipped by the site's own tracker, so it is counted here.
  const sendProps = {
    href: WHATSAPP_CHAT_HREF,
    target: '_blank',
    rel: 'noopener',
    onClick: (event: React.MouseEvent) => {
      if (!ready(event)) return
      event.preventDefault()
      rememberTap(event)
      window.open(whatsappHref(message), '_blank', 'noopener')
      const fromBar = !!event.currentTarget.closest('.send-bar')
      flushSync(() => setOpened(message))
      // What the visitor should find when coming back. From the phone bar it
      // also takes focus, since the bar goes away with its button.
      const question = document.getElementById(OPENED_ID)
      question?.scrollIntoView({ block: 'nearest' })
      if (fromBar && question) focusTarget(question, { preventScroll: true })
      else announce(OPENED_QUESTION)
      trackEvent('click_whatsapp', { placement: 'cart', page_path: window.location.pathname })
      trackCartEvent('begin_checkout', items)
    },
  }

  return {
    message,
    missing: attempted ? missing : [],
    opened: opened === message,
    ready,
    focusLine,
    sendProps,
  }
}

type Order = ReturnType<typeof useOrder>

// Delivery, the buyer, the total and the send button in one card. From lg the
// total and the button stick to the bottom of the screen while the card is
// taller than it.
function OrderCard({
  items,
  details,
  onDetails,
  order,
  onSent,
}: {
  items: CartItem[]
  details: OrderDetails
  onDetails: (change: Partial<OrderDetails>) => void
  order: Order
  onSent: () => void
}) {
  const courier = details.delivery === 'curier'
  const pinned = React.useRef<HTMLDivElement>(null)

  // A field reached with Tab may sit under the pinned total: scroll it clear.
  const uncover = ({ target }: React.FocusEvent) => {
    const block = pinned.current
    if (!block || block.contains(target) || getComputedStyle(block).position !== 'sticky') return
    const covered = target.getBoundingClientRect().bottom + 12 - block.getBoundingClientRect().top
    const before = target.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING
    if (before && covered > 0) window.scrollBy({ top: covered, behavior: 'instant' })
  }

  return (
    <div id={CARD_ID} onFocus={uncover} className="relative">
      {/* The sheet the card was cut from, as in the other closing blocks */}
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 sm:translate-x-2 sm:translate-y-2"
      />
      <div className="relative rounded-2xl bg-white p-4 sm:p-6">
        <h2 className={blockTitle}>Trimiterea comenzii</h2>
        <fieldset id={DELIVERY_ID} className="mt-3">
          <legend className={labelClass}>Livrare</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {deliveryOptions.map((option) => (
              <label
                key={option.value}
                className="flex min-h-14 cursor-pointer items-center gap-2 rounded-xl border border-field-line px-2.5 py-2 sm:gap-2.5 sm:px-3 leading-tight text-zinc-800 transition-colors hover:border-zinc-600 has-checked:border-amber-600 has-checked:bg-amber-50 has-checked:text-zinc-900 has-checked:ring-1 has-checked:ring-amber-600"
              >
                <input
                  type="radio"
                  name="cos-livrare"
                  value={option.value}
                  checked={details.delivery === option.value}
                  onChange={() => onDetails({ delivery: option.value })}
                  className="h-5 w-5 shrink-0 accent-amber-600"
                />
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold">{option.label}</span>{' '}
                  <span className="block text-[13px] tracking-tight text-zinc-600">{option.place}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-3.5 grid gap-x-3 gap-y-3.5 sm:grid-cols-2">
          {/* Only the courier needs the town, for the delivery cost. */}
          {courier && (
            <div>
              <label htmlFor="cos-localitate" className={labelClass}>
                Localitatea
                <Optional />
              </label>
              <input
                id="cos-localitate"
                type="text"
                value={details.city}
                autoComplete="address-level2"
                maxLength={60}
                onChange={(event) => onDetails({ city: event.target.value })}
                className={inputClass}
              />
            </div>
          )}
          <div className={courier ? '' : 'sm:col-span-2'}>
            <label htmlFor="cos-nume" className={labelClass}>
              Numele dvs.
              <Optional />
            </label>
            <input
              id="cos-nume"
              type="text"
              value={details.name}
              autoComplete="name"
              maxLength={60}
              onChange={(event) => onDetails({ name: event.target.value })}
              className={inputClass}
            />
          </div>
        </div>
        <div className="mt-3.5">
          <label htmlFor="cos-observatii" className={labelClass}>
            Observații
            <Optional />
          </label>
          <textarea
            id="cos-observatii"
            rows={2}
            value={details.note}
            maxLength={500}
            placeholder="ex.: altă culoare, până când aveți nevoie de comandă"
            onChange={(event) => onDetails({ note: event.target.value })}
            className={`${inputClass} resize-y`}
          />
        </div>

        {/* Not pinned with the missing names in it: they make it so tall that
            it would hide the fields above on a laptop. */}
        <div
          ref={pinned}
          data-placement="cart"
          className={`mt-5 border-t border-paper-line bg-white pt-4 lg:pb-4 ${
            order.missing.length ? '' : 'lg:sticky lg:bottom-0 lg:shadow-[0_-10px_14px_-6px_white]'
          }`}
        >
          {order.missing.length > 0 && <MissingNames order={order} />}
          {order.opened && <Opened onSent={onSent} />}
          <dl className="flex items-baseline justify-between gap-4">
            <dt className="text-zinc-600">
              <span className="font-semibold text-zinc-900">Total produse</span>{' '}
              <span className="text-[15px] tabular-nums">({cartCount(items)}&nbsp;buc.)</span>
            </dt>
            <dd className="font-display text-3xl leading-none font-bold tabular-nums text-zinc-900">
              <Total value={cartTotal(items)} />
            </dd>
          </dl>
          {/* Pickup costs nothing extra, so the note is for the courier only. */}
          {courier && (
            <p className="mt-1.5 text-sm leading-snug text-zinc-600">
              Fără livrare: costul curierului vi-l confirmăm odată cu comanda.
            </p>
          )}
          <a
            {...order.sendProps}
            id={SEND_ID}
            className={buttonClass('primary', 'lg', 'mt-3.5 w-full px-4!')}
          >
            <WhatsAppIcon className="w-5 h-5 shrink-0" />
            Trimiteți pe WhatsApp
          </a>
        </div>

        {/* The button only prepares the message; nothing is sent from here. */}
        {!order.opened && (
          <p className="mt-3 text-sm leading-snug text-zinc-600 lg:mt-0">
            Se deschide WhatsApp cu mesajul gata scris. Comanda ne ajunge numai
            după ce îl trimiteți de acolo.
          </p>
        )}
        <OtherWays items={items} order={order} />
      </div>
    </div>
  )
}

const CARD_ID = 'cos-comanda'
const DELIVERY_ID = 'cos-livrare'
const SEND_ID = 'cos-trimite'

// The figure ticks when it changes, not on page load.
function Total({ value }: { value: number }) {
  const [first] = React.useState(value)
  return (
    <span key={value} className={`inline-block ${value === first ? '' : 'total-tick'}`}>
      {formatLei(value)}
    </span>
  )
}

function MissingNames({ order }: { order: Order }) {
  return (
    <div
      role="alert"
      className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
    >
      <p className="font-semibold">Scrieți numele înainte de a trimite comanda:</p>
      <ul className="mt-1">
        {order.missing.map((item) => (
          <li key={item.key}>
            <button
              type="button"
              onClick={() => order.focusLine(item)}
              className="inline-flex min-h-11 items-center text-left font-medium underline decoration-red-300 underline-offset-4 hover:decoration-red-600"
            >
              {item.product.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

// After WhatsApp was opened. Whether the message was sent there is unknown
// here, so this asks instead of saying so. It goes when the order changes, as
// the opened message is then out of date.
const OPENED_ID = 'cos-deschis'
const OPENED_QUESTION = 'Ați trimis mesajul din WhatsApp?'

function Opened({ onSent }: { onSent: () => void }) {
  return (
    <div
      id={OPENED_ID}
      className="cart-enter mb-4 rounded-xl bg-amber-50 p-3.5 text-[15px] leading-snug text-zinc-700 ring-1 ring-inset ring-amber-300"
    >
      <p className="font-semibold text-zinc-900">{OPENED_QUESTION}</p>
      <p className="mt-1">
        Comanda ne ajunge numai după ce îl trimiteți de acolo. Dacă WhatsApp nu
        s-a deschis, copiați comanda sau trimiteți-o pe email.
      </p>
      <button
        type="button"
        onClick={onSent}
        className={buttonClass('dark', 'sm', 'mt-3 min-h-11')}
      >
        Da, goliți coșul
      </button>
    </div>
  )
}

// Email, copy, and the message itself to read before sending.
function OtherWays({ items, order }: { items: CartItem[]; order: Order }) {
  const [copied, setCopied] = React.useState(false)
  // The clipboard refused: the message is shown to copy by hand.
  const [manualCopy, setManualCopy] = React.useState(false)
  const manualField = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    if (!manualCopy) return
    manualField.current?.focus()
    manualField.current?.select()
  }, [manualCopy])

  const copy = async (event: React.MouseEvent) => {
    if (!order.ready(event)) return
    if (!(await copyText(order.message))) {
      setManualCopy(true)
      return
    }
    setCopied(true)
    trackEvent('copy_order')
    setTimeout(() => setCopied(false), 2000)
  }

  const action = `inline-flex min-h-11 items-center gap-1.5 text-sm ${textLink}`

  return (
    <div data-placement="cart" className="mt-2">
      {whatsappHref(order.message).length > LONG_WHATSAPP_URL && (
        <p className="mt-2 text-sm text-zinc-600">
          Comanda are multe rânduri. Dacă mesajul nu apare întreg în WhatsApp,
          folosiți „Copiați comanda” și lipiți-o în chat.
        </p>
      )}
      <div className="flex flex-wrap gap-x-6">
        {/* As for WhatsApp: the names, the town and the notes stay out of
            the href, and are added on click. */}
        <a
          href={emailHref(EMAIL_SUBJECT)}
          onClick={(event) => {
            if (!order.ready(event)) return
            event.preventDefault()
            window.open(emailHref(EMAIL_SUBJECT, order.message), '_self')
            trackEvent('click_email', { placement: 'cart', page_path: window.location.pathname })
            trackCartEvent('begin_checkout', items)
          }}
          className={action}
        >
          <Icon name="mail" className="w-4 h-4 shrink-0" />
          Trimiteți pe email
        </a>
        <button type="button" onClick={copy} className={action}>
          <Icon name={copied ? 'check' : 'copy'} className="w-4 h-4 shrink-0" />
          <span aria-live="polite">{copied ? 'Comanda a fost copiată' : 'Copiați comanda'}</span>
        </button>
      </div>
      {manualCopy && (
        <div className="mt-2">
          <label htmlFor="cos-mesaj" className={labelClass}>
            Selectați textul comenzii și copiați-l
          </label>
          <textarea
            ref={manualField}
            id="cos-mesaj"
            readOnly
            rows={8}
            value={order.message}
            className={inputClass}
          />
        </div>
      )}
      <details className="group border-t border-paper-line pt-1 mt-1">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-zinc-900 [&::-webkit-details-marker]:hidden">
          Vedeți mesajul comenzii
          <Icon
            name="chevronDown"
            className="h-5 w-5 shrink-0 text-amber-600 transition-transform group-open:rotate-180"
          />
        </summary>
        {/* Focusable, so the keyboard can scroll it in every browser */}
        <div
          role="region"
          aria-label="Mesajul comenzii"
          tabIndex={0}
          className="mb-1 max-h-72 overflow-y-auto rounded-xl rounded-tr-sm bg-[#d9fdd3] p-3.5 text-sm leading-relaxed whitespace-pre-line text-zinc-900 [overflow-wrap:anywhere]"
        >
          {order.message}
        </div>
      </details>
    </div>
  )
}

const [emailUser, emailDomain] = EMAIL.split('@')

const nextSteps: Array<{ title: string; text: React.ReactNode }> = [
  {
    title: 'Trimiteți mesajul',
    text: (
      <>
        Pe WhatsApp sau pe email, la{' '}
        <span className="font-medium text-zinc-900 [overflow-wrap:anywhere]">
          {emailUser}
          <wbr />@{emailDomain}
        </span>
      </>
    ),
  },
  {
    title: 'Vă răspundem cu totalul',
    text: `Cu modalitatea de plată, cu data și, dacă ați ales curierul, cu costul livrării. ${RESPONSE_TIME}`,
  },
  // Steps only: the owner has set no rule for when an order is binding.
  {
    title: 'Stabilim comanda împreună',
    text: 'După ce sunteți de acord cu totalul, cu plata și cu data.',
  },
]

function NextSteps() {
  return (
    <div className="max-lg:mt-4">
      <h2 className={blockTitle}>Ce urmează</h2>
      <ol className="mt-4 grid gap-4 sm:grid-cols-3 sm:gap-6">
        {nextSteps.map((step, index) => (
          <li key={step.title} className="flex gap-3 sm:block">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 font-display font-bold text-white"
            >
              {index + 1}
            </span>
            <div className="pt-1 sm:pt-3">
              <h3 className="leading-snug font-semibold text-zinc-900">{step.title}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-zinc-600">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

// Phones and tablets: the total and the next step stay in reach while the
// card's own button is off the screen. Until the delivery choice has been
// seen (or filled in on an earlier visit) the step is to go there: the message
// states how the order is delivered, so nobody should send it unseen.
// Hidden by app.css while the menu or the cookie banner is open, and while a
// field has the phone keyboard up.
function SendBar({
  items,
  details,
  order,
  rememberTap,
}: {
  items: CartItem[]
  details: OrderDetails
  order: Order
  rememberTap: (event: React.MouseEvent) => void
}) {
  const sendLink = React.useRef<HTMLAnchorElement>(null)
  const [sendInView, setSendInView] = React.useState(true)
  const [deliverySeen, setDeliverySeen] = React.useState(false)

  React.useEffect(() => {
    const send = document.getElementById(SEND_ID)
    const delivery = document.getElementById(DELIVERY_ID)
    if (!send || !delivery) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === send) setSendInView(entry.isIntersecting)
          else if (entry.isIntersecting) {
            // The button turns into the link: focus on it goes along.
            const focused = document.activeElement?.closest('.send-bar')
            flushSync(() => setDeliverySeen(true))
            if (focused) sendLink.current?.focus({ preventScroll: true })
          }
        }
      },
      // Whole, between the header and the bar's own place
      { threshold: 1, rootMargin: '-65px 0px -72px 0px' },
    )
    observer.observe(send)
    observer.observe(delivery)
    return () => observer.disconnect()
  }, [])

  const canSend = deliverySeen || !isEmptyDetails(details)
  const delivery = deliveryOptions.find((option) => option.value === details.delivery)!

  return (
    <aside
      aria-label="Trimiterea comenzii"
      data-mobile-bar
      data-placement="cart"
      inert={sendInView}
      className={`send-bar fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-slate-900 pt-2 pr-[max(0.75rem,env(safe-area-inset-right))] pb-[calc(0.5rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] transition-transform duration-200 lg:hidden ${
        sendInView ? 'translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        <p className="min-w-0 leading-tight text-white">
          <span className="sr-only">Total produse: </span>
          <span className="block font-display text-xl font-bold tabular-nums">
            <Total value={cartTotal(items)} />
          </span>{' '}
          <span className="block text-[13px] whitespace-nowrap text-zinc-400">
            {canSend ? delivery.short : `${cartCount(items)}\u00a0buc.`}
          </span>
        </p>
        {canSend ? (
          <a
            {...order.sendProps}
            ref={sendLink}
            className={buttonClass('primary', 'md', 'px-4! whitespace-nowrap')}
          >
            <WhatsAppIcon className="w-5 h-5 shrink-0 max-[359px]:hidden" />
            Trimiteți pe WhatsApp
          </a>
        ) : (
          <button
            type="button"
            onClick={(event) => {
              rememberTap(event)
              // The card with its heading, or on short (landscape) screens
              // the choice itself, which must be in view.
              const card = document.getElementById(CARD_ID)
              const choice = document.getElementById(DELIVERY_ID)
              ;(window.innerHeight < 480 ? choice : card)?.scrollIntoView({ block: 'start' })
              setDeliverySeen(true)
              // The chosen option: no text field, so no phone keyboard.
              choice
                ?.querySelector<HTMLInputElement>('input:checked')
                ?.focus({ preventScroll: true })
            }}
            className={buttonClass('primary', 'md', 'px-4! whitespace-nowrap')}
          >
            Alegeți livrarea
            <Icon name="arrowRight" className="h-5 w-5 rotate-90" />
          </button>
        )}
      </div>
    </aside>
  )
}

// Four products, to fill the two-column phone grid and the desktop row: the
// first of every category (Christmas only while the promo is on), then second
// ones from the leading categories.
const suggestions: ShopProduct[] = (() => {
  const shelves = shopCategories
    .filter((category) => SHOW_CHRISTMAS_PROMO || !category.seasonal)
    .map((category) => shopProductsIn(category.id))
  return [0, 1].flatMap((n) => shelves.map((shelf) => shelf[n])).slice(0, 4)
})()

function EmptyCart({
  emptied,
  undo,
}: {
  emptied: 'cleared' | 'sent' | null
  undo: React.ReactNode
}) {
  const heading = React.useRef<HTMLHeadingElement>(null)

  React.useEffect(() => {
    if (emptied && heading.current) focusTarget(heading.current)
  }, [emptied])

  return (
    <>
      <div className="mx-auto max-w-xl text-center">
        <span
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
            emptied === 'sent' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-900 text-amber-400'
          }`}
        >
          <Icon name={emptied === 'sent' ? 'check' : 'bag'} strokeWidth={2} className="w-7 h-7" />
        </span>
        <h2 ref={heading} className="mt-4 text-2xl font-bold text-zinc-900 sm:text-3xl">
          {emptied === 'sent' ? 'Vă mulțumim!' : 'Coșul este gol'}
        </h2>
        {undo && <div className="mt-4 flex justify-center">{undo}</div>}
        <p className="mt-3 leading-relaxed text-zinc-600 sm:text-lg">
          {emptied === 'sent' ? (
            <>
              După ce primim mesajul, vă răspundem cu totalul, cu modalitatea de
              plată și cu data. {RESPONSE_TIME}
            </>
          ) : (
            <>
              Alegeți din magazin produse tăiate laser în atelierul nostru din
              Craiova, la prețuri fixe, de la {formatLei(SHOP_MIN_PRICE)}/buc.
            </>
          )}
        </p>
        <Link to="/magazin" className={buttonClass('dark', 'lg', 'mt-6')}>
          {emptied === 'sent' ? 'Înapoi la magazin' : 'Vedeți magazinul'}
          <Icon name="arrowRight" className="w-5 h-5" />
        </Link>
      </div>

      <div className="mt-10 sm:mt-14">
        <h2 className={blockTitle}>Din magazin</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-4">
          {suggestions.map((product) => (
            <li key={product.slug}>
              <ShelfItem
                product={product}
                sizes="(min-width: 1280px) 290px, (min-width: 1024px) 23vw, 46vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
