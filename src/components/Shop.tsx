import { Link } from '@tanstack/react-router'
import * as React from 'react'
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { QuantityStepper } from '~/components/QuantityStepper'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { CheckList, buttonClass, textLink } from '~/components/ui'
import { DELIVERY, RESPONSE_TIME, URGENT, formatLei, whatsappHref } from '~/data/business'
import { shopWhatsappMessage } from '~/data/products'
import { type Personalization, type ShopProduct, formatPrice, formatSize } from '~/data/shop'
import {
  MAX_QUANTITY,
  addToCart,
  cartCount,
  normalizeText,
  removeFromCart,
  trackCartEvent,
  useCart,
} from '~/utils/cart'

// Shared UI of the shop: the product card, the product page's order form, the
// name window of /magazin, the "added to cart" toast and the product pages'
// facts list.

const capitalize = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`

// A menu label mid-sentence: "globuri de Crăciun cu nume" (proper nouns stay
// capitalised).
export const midSentence = (text: string) => `${text.charAt(0).toLowerCase()}${text.slice(1)}`

// "Plexiglas roșu · 9 × 9 cm"
export function productMeta(product: ShopProduct) {
  return `${capitalize(product.finish)}\u00a0· ${formatSize(product.size)}`
}

// Romanian puts "de" between numbers from 20 up and the noun: "20 de
// caractere", but "12 caractere".
function characters(count: number) {
  const n = count % 100
  return `${count}\u00a0${count >= 20 && (n === 0 || n >= 20) ? 'de\u00a0' : ''}caractere`
}

// "Glob de Crăciun personalizat cu nume, „Maria”, 2 buc."; an empty optional
// field reads "ca în poză („Craiova 26”)", as in the order message.
function addedLabel(product: ShopProduct, text: string, quantity: number) {
  const field = product.personalization
  const personal = text ? `, „${text}”` : field ? `, ca în poză („${field.example}”)` : ''
  return `${product.name}${personal}, ${quantity}\u00a0buc.`
}

// --- Toast -----------------------------------------------------------------

type Toast = { id: number; label: string }

let toast: Toast | null = null
let toastId = 0
const toastListeners = new Set<() => void>()

function setToast(next: Toast | null) {
  toast = next
  for (const listener of toastListeners) listener()
}

function subscribeToast(listener: () => void) {
  toastListeners.add(listener)
  return () => toastListeners.delete(listener)
}

// Quick-add from a card: adds one piece and tells the page's <ShopToast/>.
export function quickAdd(product: ShopProduct) {
  addToCart(product, '', 1)
  toastId += 1
  setToast({ id: toastId, label: addedLabel(product, '', 1) })
}

const TOAST_MS = 5000

// Confirmation for the card buttons, rendered once per page. It sits just
// below the sticky header (`belowBar`: and the shop's category bar), under
// the cart icon on desktop, and stays while it is hovered or holds focus. On
// phones the bottom bar already shows the cart, so there it is only announced;
// it is seen while the cookie banner hides that bar. The live region is always
// in the DOM, so screen readers announce each new message.
export function ShopToast({ belowBar = false }: { belowBar?: boolean }) {
  const current = useSyncExternalStore(subscribeToast, () => toast, () => null)
  const cart = useCart()
  // The toast being hovered or focused. Tied to its id: closing a toast
  // removes it without a mouseleave or blur, and a plain flag would then
  // keep the next toast open for good.
  const [pausedId, setPausedId] = useState<number | null>(null)
  const paused = current !== null && pausedId === current.id

  useEffect(() => {
    if (!current || paused) return
    const timer = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(timer)
  }, [current, paused])

  // A toast left open on another page would be stale there.
  useEffect(() => () => setToast(null), [])

  return (
    <div
      role="status"
      className={`pointer-events-none fixed inset-x-0 z-40 flex justify-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:justify-end lg:pr-[max(2rem,calc((100vw-80rem)/2+2rem))] ${
        belowBar ? 'top-[7.75rem]' : 'top-[4.5rem]'
      }`}
    >
      {current && (
        <div
          key={current.id}
          onMouseEnter={() => setPausedId(current.id)}
          onMouseLeave={() => setPausedId(null)}
          onFocus={() => setPausedId(current.id)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setPausedId(null)
          }}
          className="shop-toast pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-slate-900 max-lg:[html[data-consent=done]_&]:sr-only py-3 pl-4 pr-1 text-sm text-white shadow-xl shadow-slate-900/30 ring-1 ring-white/10"
        >
          <Icon
            name="check"
            strokeWidth={2.25}
            className="mt-0.5 w-5 h-5 shrink-0 text-amber-400"
          />
          <div className="min-w-0 flex-1">
            <p className="leading-snug">
              Adăugat în coș:{' '}
              <span className="font-semibold">{current.label}</span>
            </p>
            <Link
              to="/cos"
              onClick={() => setToast(null)}
              className="-my-1 inline-flex max-lg:[html[data-consent=done]_&]:hidden min-h-11 items-center gap-1.5 font-semibold text-amber-300 underline decoration-amber-400/40 underline-offset-4 hover:text-amber-200"
            >
              Vedeți coșul ({cartCount(cart)})
              <Icon name="arrowRight" className="w-4 h-4" />
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Închideți mesajul"
            className="inline-flex max-lg:[html[data-consent=done]_&]:hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}

// --- Card ------------------------------------------------------------------

// Shop tile for /magazin and "Alte produse". The name is the link, and its
// ::after layer makes the whole card the tap target; the button sits above
// that layer. Products with a name can't be added straight away: their button
// opens the name window (onChooseName, /magazin) or, where the page has none,
// leads to the product page, as it also does without JavaScript. The globes
// with a city open the window too; elsewhere they are added as on the photo.
//
// `featured`: across both phone columns, for the first of an odd number of
// products, so the row below stays full.
export function ShopCard({
  product,
  sizes,
  dark = false,
  featured = false,
  eager = false,
  onChooseName,
}: {
  product: ShopProduct
  sizes: string
  dark?: boolean
  featured?: boolean
  // For the card that reaches into the first screen on phones
  eager?: boolean
  onChooseName?: (product: ShopProduct) => void
}) {
  const field = product.personalization
  const asksText = !!field && (field.required || !!onChooseName)
  const askLabel = field?.required ? 'Scrieți numele' : 'Scrieți orașul'
  const cart = useCart()
  const inCart = cartCount(cart.filter((item) => item.slug === product.slug))
  const photoRef = useRef<HTMLDivElement>(null)

  const actionClass = `relative z-10 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-transparent px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
    dark
      ? 'bg-white text-slate-950 hover:bg-amber-300'
      : 'bg-slate-900 text-white hover:bg-slate-700'
  }`

  return (
    <article className="group relative flex h-full flex-col">
      <div
        ref={photoRef}
        className={`relative overflow-hidden rounded-xl bg-slate-900 ${
          featured ? 'aspect-[4/3] sm:aspect-[4/5]' : 'aspect-square sm:aspect-[4/5]'
        } ${dark ? 'ring-1 ring-white/10' : ''}`}
      >
        <ResponsiveImage
          name={product.image}
          alt={product.alt}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
          className="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
        />
        {/* The cut line, as on the home page tiles */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-amber-400 to-orange-500 transition-transform duration-500 ease-out group-focus-within:scale-x-100 group-hover:scale-x-100"
        />
        {/* Empty on the server and until the cart is read, so it never
            shifts anything. */}
        {inCart > 0 && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-amber-400 py-1 pl-2 pr-2.5 text-xs font-bold text-slate-950">
            <Icon name="check" strokeWidth={3} className="h-3.5 w-3.5" />
            {inCart} în coș
          </span>
        )}
      </div>
      <div className="@container flex flex-1 flex-col pt-3 sm:pt-4">
        <h3
          className={`font-semibold leading-snug [overflow-wrap:anywhere] sm:text-lg ${
            dark ? 'text-white' : 'text-zinc-900'
          }`}
        >
          <Link
            to="/magazin/$slug"
            params={{ slug: product.slug }}
            className={`after:absolute after:inset-0 after:rounded-xl ${
              dark ? 'group-hover:text-amber-300' : 'group-hover:text-amber-800'
            }`}
          >
            {product.name}
          </Link>
        </h3>
        <p className={`mt-1 text-[13px] leading-snug sm:text-sm ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
          {productMeta(product)}
        </p>
        <p
          className={`mt-1.5 hidden text-sm leading-relaxed sm:block ${dark ? 'text-zinc-300' : 'text-zinc-600'}`}
        >
          {product.summary}
        </p>
        {/* By the card's own width, since the same card is 170px wide on
            phones, 225px at four columns on a small laptop and 390px at
            three: the price and the button share a row from 280px. */}
        <div className="mt-auto flex flex-col gap-2.5 pt-3 @min-[17.5rem]:flex-row @min-[17.5rem]:items-center @min-[17.5rem]:justify-between">
          <p
            className={`font-display text-2xl leading-none font-bold ${
              dark ? 'text-white' : 'text-zinc-900'
            }`}
          >
            {formatPrice(product)}
            <span
              className={`font-sans text-sm font-medium ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}
            >
              /buc.
            </span>
          </p>
          {asksText ? (
            <Link
              to="/magazin/$slug"
              params={{ slug: product.slug }}
              onClick={(event) => {
                if (!onChooseName || event.metaKey || event.ctrlKey || event.shiftKey) return
                event.preventDefault()
                onChooseName(product)
              }}
              aria-haspopup={onChooseName ? 'dialog' : undefined}
              aria-label={`${askLabel}: ${product.name}`}
              className={actionClass}
            >
              <Icon name="pencil" className="h-4 w-4 shrink-0" />
              {askLabel}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                quickAdd(product)
                flyToCart(photoRef.current)
              }}
              // Starts with the visible label; the name tells the repeated
              // buttons apart in a screen reader.
              aria-label={`Adăugați în coș: ${product.name}`}
              className={actionClass}
            >
              <Icon name="bag" className="h-4 w-4 shrink-0" />
              {/* The full label doesn't fit a 2-column card on phones. */}
              <span>
                Adăugați<span className="hidden @min-[12rem]:inline"> în coș</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

// The added piece travels to the cart in the header, so the eye learns where
// it went. Decorative: the toast and the cart count carry the message, and
// with reduced motion nothing moves.
function flyToCart(photo: HTMLElement | null) {
  const image = photo?.querySelector('img')
  const target = [...document.querySelectorAll<HTMLElement>('header [data-cart-link]')].find(
    (link) => link.offsetParent,
  )
  if (!photo || !image || !target) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const from = photo.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  // A square around the piece, which sits in the middle of every photo
  const size = Math.min(from.width, from.height, 240)
  const left = from.left + (from.width - size) / 2
  const top = from.top + (from.height - size) / 2
  const flyer = document.createElement('img')
  flyer.src = image.currentSrc || image.src
  flyer.alt = ''
  flyer.setAttribute('aria-hidden', 'true')
  flyer.style.cssText = `position:fixed;z-index:55;left:${left}px;top:${top}px;width:${size}px;height:${size}px;object-fit:cover;border-radius:12px;pointer-events:none;box-shadow:0 0 0 2px #fbbf24`
  document.body.append(flyer)
  const x = to.left + to.width / 2 - (left + size / 2)
  const y = to.top + to.height / 2 - (top + size / 2)
  const animation = flyer.animate(
    [
      { transform: 'none', opacity: 1 },
      { transform: `translate(${x * 0.45}px, ${y * 0.75}px) scale(0.45)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x}px, ${y}px) scale(0.08)`, opacity: 0.6 },
    ],
    { duration: 620, easing: 'cubic-bezier(0.3, 0.1, 0.3, 1)' },
  )
  const remove = () => flyer.remove()
  animation.addEventListener('finish', remove)
  animation.addEventListener('cancel', remove)
}

// --- Name window -----------------------------------------------------------

// Orders a product with a name (or a city) without leaving the shop: a modal
// <dialog>, so the browser supplies the focus trap, Esc and the return of
// focus. It hangs from the top, clear of the phone keyboard, and only grows
// downwards, so the button stays put as the names are listed.
//
// Open it from flushSync in the click handler: the layout effect then focuses
// the field inside the tap, which is the only time iOS shows the keyboard.
//
// `inCart`: opened from /cos, so it leads back there instead of to it.
export function NameDialog({
  product,
  onClose,
  inCart = false,
}: {
  product: ShopProduct | null
  onClose: () => void
  inCart?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const close = () => ref.current?.close()

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!product || !dialog) return
    if (!dialog.open) dialog.showModal()
    dialog.querySelector<HTMLInputElement>('input')?.focus()
    trackCartEvent('view_item', [{ product, quantity: 1 }])
  }, [product])

  // Back may only drop a #category from the address, which keeps this page
  // and would leave the window open over it.
  useEffect(() => {
    const onPop = () => ref.current?.close()
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // The content covers the dialog's whole box, so a click on the
        // element itself is a click on the backdrop. A name typed but not
        // added yet is not thrown away by a stray tap.
        const typed = ref.current?.querySelector('input')?.value
        if (event.target === event.currentTarget && !typed) close()
      }}
      className="name-dialog m-auto mt-3 max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border border-transparent bg-white bg-clip-padding p-0 text-zinc-900 shadow-2xl shadow-black/40 sm:mt-[max(0.75rem,14dvh)]"
    >
      {product?.personalization && (
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="relative hidden overflow-hidden bg-slate-900 sm:block">
            <ResponsiveImage
              name={product.image}
              alt=""
              sizes="310px"
              // Whole, never cropped: the piece may be a name edge to edge.
              // The faded edges melt into the panel's slate (app.css).
              className="shop-scene-photo absolute inset-x-0 top-1/2 h-auto w-full -translate-y-1/2 [--fade-top:12%] [--fade:0%]"
            />
          </div>
          <div className="p-4 sm:p-7">
            <div className="flex items-start gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-900 sm:hidden">
                <ResponsiveImage
                  name={product.image}
                  alt=""
                  sizes="56px"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-lg leading-tight font-bold sm:text-2xl">
                  {product.name}
                </h2>
                <p className="mt-1 text-sm text-zinc-600 sm:text-base">
                  <strong className="font-bold text-zinc-900">{formatPrice(product)}</strong>
                  /buc., {product.personalization.required ? 'cu numele inclus' : 'cu textul inclus'}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Închideți fereastra"
                className="-mt-2 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              >
                <Icon name="close" className="h-6 w-6" />
              </button>
            </div>
            <NameForm
              key={product.slug}
              product={product}
              field={product.personalization}
              onClose={close}
              inCart={inCart}
            />
          </div>
        </div>
      )}
    </dialog>
  )
}

// The window's form, short enough to stay above a phone keyboard. Families
// and classes order one piece per name, so after each add the field empties
// and keeps focus, and the names already in the cart are listed under it,
// where a typo is easy to see and to take out.
function NameForm({
  product,
  field,
  onClose,
  inCart,
}: {
  product: ShopProduct
  field: Personalization
  onClose: () => void
  inCart: boolean
}) {
  const cart = useCart()
  const lines = cart.filter((item) => item.slug === product.slug)
  const [text, setText] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState(false)
  // Announced, and keyed by id, so the same text twice is said twice
  const [status, setStatus] = useState({ id: 0, text: '' })
  const say = (text: string) => setStatus((last) => ({ id: last.id + 1, text }))
  // The line the last add went to, to keep its chip in view
  const [lastKey, setLastKey] = useState({ id: 0, key: '' })
  const [full, setFull] = useState(false)
  const lastAdd = useRef(0)
  const listRef = useRef<HTMLUListElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const textId = `${id}-text`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const clean = normalizeText(text)
    inputRef.current?.focus()
    // The field is empty right after an add: the second half of a double tap
    // must not order another piece (or complain that the name is missing).
    if (!clean && Date.now() - lastAdd.current < 800) return
    if (field.required && !clean) {
      setError(true)
      say('')
      return
    }
    const before = lines.find((item) => item.text === clean)?.quantity ?? 0
    const line = addToCart(product, clean, quantity)
    const added = line.quantity - before
    lastAdd.current = Date.now()
    setFull(added < quantity)
    say(
      added < quantity
        ? `Maximum ${MAX_QUANTITY} de bucăți din același model.`
        : `Adăugat în coș: ${addedLabel(product, line.text, quantity)}`,
    )
    setLastKey((last) => ({ id: last.id + 1, key: line.key }))
    setText('')
    setQuantity(1)
  }

  useLayoutEffect(() => {
    if (!lastKey.id) return
    const chips = listRef.current?.children ?? []
    const index = lines.findIndex((item) => item.key === lastKey.key)
    chips[index]?.scrollIntoView({ block: 'nearest' })
  }, [lastKey.id])

  return (
    <form onSubmit={submit} noValidate className="mt-4 sm:mt-6">
      <label htmlFor={textId} className="block font-semibold">
        {field.label}
        {!field.required && <span className="font-normal text-zinc-600"> (opțional)</span>}
      </label>
      <input
        ref={inputRef}
        id={textId}
        type="text"
        value={text}
        maxLength={field.maxLength}
        placeholder={`ex.: ${field.example}`}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        enterKeyHint="done"
        aria-invalid={error || undefined}
        aria-describedby={error ? `${errorId} ${hintId}` : hintId}
        onChange={(event) => {
          setText(event.target.value)
          setError(false)
        }}
        // A held Enter would submit over and over.
        onKeyDown={(event) => {
          if (event.key === 'Enter' && event.repeat) event.preventDefault()
        }}
        className={`mt-1.5 block min-h-12 w-full rounded-xl border bg-white px-4 text-base placeholder:text-zinc-500 ${
          error ? 'border-red-600' : 'border-field-line hover:border-zinc-600'
        }`}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-red-700">
          <Icon name="close" strokeWidth={2.25} className="h-4 w-4 shrink-0" />
          Scrieți {midSentence(field.label)}.
        </p>
      )}
      <p id={hintId} className="mt-1.5 text-sm leading-snug text-zinc-600">
        {field.required
          ? `Exact cum doriți să apară, cu diacritice (maximum ${characters(field.maxLength)}).`
          : `Lăsați gol pentru „${field.example}”, ca în poză (maximum ${characters(field.maxLength)}).`}
      </p>

      <div className="mt-3.5 flex gap-2.5">
        <QuantityStepper
          value={quantity}
          onChange={(next) => {
            setQuantity(next)
            say(`Cantitate: ${next}`)
          }}
          label="Cantitate"
        />
        <button
          type="submit"
          // Keeps focus in the field, and so the phone keyboard open
          onMouseDown={(event) => event.preventDefault()}
          className={buttonClass('primary', 'md', 'min-w-0 flex-1 px-3! whitespace-nowrap')}
        >
          <Icon name="bag" className="h-5 w-5 shrink-0" />
          <span>
            Adăugați<span className="max-[379px]:hidden"> în coș</span>
          </span>
        </button>
      </div>

      <p role="status" className="sr-only">
        <span key={status.id}>{status.text}</span>
      </p>
      {full && (
        <p aria-hidden="true" className="mt-3 text-sm font-semibold text-red-700">
          Maximum {MAX_QUANTITY} de bucăți din același model.
        </p>
      )}

      {lines.length > 0 && (
        <div className="mt-4 border-t border-paper-line pt-3">
          <p id={`${id}-lines`} className="text-sm font-semibold">
            În coș
          </p>
          {/* Two rows and the start of a third, so it shows there is more */}
          <ul
            ref={listRef}
            aria-labelledby={`${id}-lines`}
            className="relative mt-1.5 flex max-h-28 flex-wrap gap-2 overflow-y-auto"
          >
            {lines.map((item) => {
              const name = item.text || field.example
              return (
                <li
                  key={item.key}
                  className="name-chip inline-flex items-center rounded-full bg-paper pl-3.5 text-[15px] ring-1 ring-inset ring-paper-line"
                >
                  <span className="[overflow-wrap:anywhere]">
                    <span className="font-semibold">{name}</span>
                    {item.quantity > 1 && <span className="text-zinc-600"> × {item.quantity}</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removeFromCart(item.key)
                      setFull(false)
                      say(`Scos din coș: ${name}`)
                      inputRef.current?.focus()
                    }}
                    aria-label={`Scoateți din coș: ${name}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-zinc-500 transition-colors hover:text-zinc-900"
                  >
                    <Icon name="close" strokeWidth={2.25} className="h-4 w-4" />
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="mt-2 flex flex-wrap items-center gap-x-6">
            {!inCart && (
              <Link to="/cos" className={`inline-flex min-h-11 items-center gap-1.5 ${textLink}`}>
                Vedeți coșul ({cartCount(cart)})
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center font-medium text-zinc-700 underline decoration-zinc-400 underline-offset-4 hover:text-zinc-900"
            >
              {inCart ? 'Înapoi la coș' : 'Continuați cumpărăturile'}
            </button>
          </div>
        </div>
      )}
    </form>
  )
}

// --- Product page form -----------------------------------------------------

type Added = { label: string; name: boolean }

// The product page's order form: the personalisation, the quantity and the
// add button, with an inline confirmation. After a name is added the field is
// emptied and, after a keyboard or mouse submit, keeps focus, since families
// order one globe per name.
export function AddToCartForm({ product }: { product: ShopProduct }) {
  const field = product.personalization
  const cart = useCart()
  const [text, setText] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState<Added | null>(null)
  // Spoken after "−" / "+" (focus stays on the button, so nothing else
  // would say the new amount); not after the reset to 1 that follows an add.
  const [quantityStatus, setQuantityStatus] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  // How the add button was pressed: a touch refocus would reopen the phone
  // keyboard over the confirmation.
  const pointerType = useRef('')
  const id = useId()
  const textId = `${id}-text`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const quantityId = `${id}-quantity`

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const clean = normalizeText(text)
    if (field?.required && !clean) {
      setError(`Scrieți ${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}.`)
      inputRef.current?.focus()
      return
    }
    const line = addToCart(product, clean, quantity)
    setAdded({ label: addedLabel(product, line.text, quantity), name: !!field?.required })
    setQuantity(1)
    setQuantityStatus('')
    if (field?.required) {
      setText('')
      if (pointerType.current !== 'touch') inputRef.current?.focus()
    }
    pointerType.current = ''
    // On phones the confirmation would open under the bottom bar; html's
    // scroll-padding keeps it clear. Nothing moves when it is already in view.
    requestAnimationFrame(() => statusRef.current?.scrollIntoView({ block: 'nearest' }))
  }

  const changeQuantity = (next: number) => {
    setQuantity(next)
    setQuantityStatus(`Cantitate: ${next}. Total: ${formatLei(product.price * next)}.`)
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {field && (
        <div>
          <label htmlFor={textId} className="block font-semibold text-zinc-900">
            {field.label}
            {!field.required && (
              <span className="font-normal text-zinc-600"> (opțional)</span>
            )}
          </label>
          <input
            ref={inputRef}
            id={textId}
            type="text"
            value={text}
            maxLength={field.maxLength}
            placeholder={`ex.: ${field.example}`}
            autoComplete="off"
            // As in the cart: the name is cut exactly as typed, so no
            // spell-check marks and no lower-case start. Autocorrect stays on,
            // as it suggests the diacritics the hint asks for.
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint="done"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${errorId} ${hintId}` : hintId}
            onChange={(event) => {
              setText(event.target.value)
              if (error) setError(null)
            }}
            className={`mt-2 block min-h-12 w-full rounded-xl border bg-white px-4 text-base text-zinc-900 placeholder:text-zinc-500 ${
              error ? 'border-red-600' : 'border-field-line hover:border-zinc-600'
            }`}
          />
          {error && (
            <p id={errorId} className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-700">
              <Icon name="close" strokeWidth={2.25} className="w-4 h-4 shrink-0" />
              {error}
            </p>
          )}
          <p id={hintId} className="mt-2 text-sm leading-relaxed text-zinc-600">
            {field.required
              ? `Scrieți-l exact cum doriți să apară, cu diacritice (maximum ${characters(field.maxLength)}). Pentru mai multe nume, adăugați-le în coș pe rând.`
              : `Lăsați gol pentru „${field.example}”, ca în poză (maximum ${characters(field.maxLength)}).`}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <label htmlFor={quantityId} className="block font-semibold text-zinc-900">
            Cantitate
          </label>
          <QuantityStepper
            id={quantityId}
            value={quantity}
            onChange={changeQuantity}
            className="mt-2"
          />
        </div>
        <p className="pb-2.5 text-zinc-600">
          Total:{' '}
          <span className="text-lg font-bold text-zinc-900">
            {formatLei(product.price * quantity)}
          </span>
        </p>
      </div>

      <p role="status" className="sr-only">
        {quantityStatus}
      </p>

      <button
        type="submit"
        onPointerDown={(event) => {
          pointerType.current = event.pointerType
        }}
        className={buttonClass('primary', 'lg', 'w-full')}
      >
        <Icon name="bag" className="w-5 h-5 shrink-0" />
        Adăugați în coș
      </button>

      <div ref={statusRef} role="status">
        {added && (
          <div className="rounded-xl bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-950 ring-1 ring-inset ring-emerald-200">
            <p className="flex gap-2">
              <Icon
                name="check"
                strokeWidth={2.25}
                className="mt-0.5 w-4 h-4 shrink-0 text-emerald-700"
              />
              <span>
                Adăugat în coș: <strong className="font-semibold">{added.label}</strong>
                {added.name && ' Pentru alt nume, scrieți-l mai sus și adăugați-l și pe el.'}
              </span>
            </p>
            <div className="mt-1 flex flex-wrap gap-x-5 pl-6">
              <Link
                to="/cos"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-zinc-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-800"
              >
                Vedeți coșul ({cartCount(cart)})
                <Icon name="arrowRight" className="w-4 h-4" />
              </Link>
              <Link
                to="/magazin"
                className="inline-flex min-h-11 items-center font-medium text-zinc-700 underline decoration-zinc-400 underline-offset-4 hover:text-zinc-900"
              >
                Continuați cumpărăturile
              </Link>
            </div>
          </div>
        )}
      </div>

      <p className="border-t border-zinc-200 pt-4 text-sm text-zinc-600">
        Aveți o întrebare despre acest produs?{' '}
        <a
          // The same question as the header and the bottom bar send here
          href={whatsappHref(shopWhatsappMessage(product))}
          target="_blank"
          rel="noopener"
          data-placement="product-question"
          className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-zinc-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-800"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          Întrebați-ne pe WhatsApp
        </a>
      </p>
    </form>
  )
}

// --- Facts -----------------------------------------------------------------

// "Bine de știut" on the product pages: only facts the owner
// has published (see shop.ts). Delivery cost and payment are confirmed in
// the chat, never stated here.
export const shopFacts: React.ReactNode[] = [
  'Prețurile sunt pe bucată; la produsele cu nume, numele este inclus în preț.',
  'Pentru cantități mari oferim reduceri.',
  'Putem adapta textul, culoarea sau motivul oricărui model.',
  DELIVERY,
  'Vă confirmăm pe WhatsApp costul livrării și modalitatea de plată.',
  `La nevoie, ${URGENT}.`,
  RESPONSE_TIME,
]

export function ShopFacts({ className = '' }: { className?: string }) {
  return <CheckList items={shopFacts} className={className} />
}
