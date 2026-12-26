import * as React from 'react'
import { flushSync } from 'react-dom'
import { Anchors, FormCard } from '~/components/FormFields'
import {
  FieldError,
  MessageActions,
  Optional,
  fieldClass,
  hintClass,
  labelClass,
  useMessageForm,
} from '~/components/MessageForm'
import { QuantityStepper } from '~/components/QuantityStepper'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { RESPONSE_TIME, formatLei } from '~/data/business'
import { placuta as plaqueContours } from '~/data/cut-paths.gen.json'
import { MAX_QUANTITY } from '~/utils/cart'
import { focusTarget } from '~/utils/focus'
import {
  type PlaqueModel,
  type PlaqueSize,
  missingPlaqueText,
  ORDER_STAGE_ID,
  plaqueAnchor,
  plaqueModelAnchor,
  plaqueDraft,
  plaqueMessage,
  plaqueModels,
  plaqueSizes,
} from '~/utils/plaque-order'

// The first screen of /placute-adresa: the finished plaques on the machine
// bed, where the model is chosen, and the order form. The form only writes a
// message; the owner answers in the chat with the price and the date.
//
// No preview of the typed text, on purpose: the page never promises one.

// --- Photos ----------------------------------------------------------------

// For the links to #modelul: the router moves focus there only when the
// address changes, so a second choice would leave it nowhere. The change is
// drawn first, so a screen reader hears the new model's name.
export function goToOrder(change?: () => void) {
  if (change) flushSync(change)
  const stage = document.getElementById(ORDER_STAGE_ID)
  if (stage) focusTarget(stage, { preventScroll: true })
}

export function PlaqueStage({
  model,
  onModel,
  className = '',
}: {
  model: PlaqueModel
  onModel: (model: PlaqueModel) => void
  className?: string
}) {
  // Not on the first render: the photo is there from the first paint.
  const [changed, setChanged] = React.useState(false)
  const first = React.useRef(model.id)
  // Decorative, so its contours stay out of the server's HTML
  const [glint, setGlint] = React.useState(false)
  React.useEffect(() => setGlint(true), [])
  React.useEffect(() => {
    if (model.id !== first.current) setChanged(true)
  }, [model.id])

  return (
    // The gallery's buttons lead here: on phones to the photo, with the form
    // under it; from lg to the top of the page, where both are in view.
    <div
      id={ORDER_STAGE_ID}
      role="group"
      aria-label={`Modelul ales: ${model.title}`}
      className={`relative lg:scroll-mt-96 ${className}`}
    >
      <Anchors
        ids={[...plaqueSizes.map(plaqueAnchor), ...plaqueModels.map(plaqueModelAnchor)]}
        className="lg:scroll-mt-96"
      />
      {/* On a phone held sideways the photo leaves room for the model's name. */}
      <div className="laser-bed plaque-stage relative p-2 max-lg:max-w-[calc(55svh*16/9+1.5rem)] sm:p-3 lg:p-4">
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-[#c4c0bb]">
          <ResponsiveImage
            key={model.id}
            name={model.stage.image}
            alt={model.stage.alt}
            sizes="(min-width: 1280px) 650px, (min-width: 1024px) calc(100vw - 560px), (min-width: 640px) calc(100vw - 72px), 80vw"
            priority
            style={model.stage.position ? { objectPosition: model.stage.position } : undefined}
            className={`h-full w-full object-cover ${changed ? 'plaque-photo-in' : ''}`}
          />
          {glint && model.id === 'inox' && <GoldGlint />}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 max-[319px]:flex-wrap sm:gap-4">
        <div role="group" aria-label="Alegeți modelul" className="flex shrink-0 gap-2">
          {plaqueModels.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === model.id}
              aria-label={item.title}
              onClick={() => onModel(item)}
              className={`laser-pick h-12 w-14 overflow-hidden rounded-lg transition-[opacity,box-shadow] duration-200 focus-visible:opacity-100 focus-visible:outline-white! sm:h-14 sm:w-[4.5rem] ${
                item.id === model.id
                  ? 'ring-2 ring-amber-400'
                  : 'opacity-65 ring-1 ring-white/25 hover:opacity-100'
              }`}
            >
              <ResponsiveImage
                name={item.stage.image}
                alt=""
                sizes="96px"
                style={item.stage.position ? { objectPosition: item.stage.position } : undefined}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
        <p className="min-w-0 text-sm leading-snug">
          <span className="block text-zinc-400">Modelul ales</span>
          <span className="block font-semibold text-white">{model.title}</span>
        </p>
      </div>
    </div>
  )
}

// A reflection passing over the gold mirror acrylic, as when you walk past the
// plaque. The letters are the traced contours of this very photo
// (scripts/trace-cut-paths.py, outline last), so the light stays on the gold.
const letters = plaqueContours.paths.slice(0, -1).join('')

function GoldGlint() {
  return (
    <svg
      viewBox={`0 0 1200 ${plaqueContours.height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="plaque-glint pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <clipPath id="plaque-letters">
          <path d={letters} clipRule="evenodd" />
        </clipPath>
        <linearGradient id="plaque-light" x1="0" x2="1" y1="0" y2="0.35">
          <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.47" stopColor="#fffbea" stopOpacity="0.95" />
          <stop offset="0.53" stopColor="#fffbea" stopOpacity="0.95" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g clipPath="url(#plaque-letters)">
        <rect
          y="480"
          width="700"
          height="640"
          fill="url(#plaque-light)"
          className="plaque-glint-light"
        />
      </g>
    </svg>
  )
}

// --- Form ------------------------------------------------------------------

const EMAIL_SUBJECT = 'Comandă plăcuță de adresă - LaserCraft'
export const ORDER_FORM_ID = 'comandati'

export function PlaqueForm({
  model,
  size,
  onSize,
  className = '',
}: {
  model: PlaqueModel
  size: PlaqueSize
  onSize: (size: PlaqueSize) => void
  className?: string
}) {
  const [number, setNumber] = React.useState(() => plaqueDraft.number)
  const [street, setStreet] = React.useState(() => plaqueDraft.street)
  const [note, setNote] = React.useState(() => plaqueDraft.note)
  const [quantity, setQuantity] = React.useState(() => plaqueDraft.quantity)
  const [error, setError] = React.useState(false)
  const numberField = React.useRef<HTMLInputElement>(null)
  const streetField = React.useRef<HTMLInputElement>(null)
  const noteField = React.useRef<HTMLTextAreaElement>(null)

  const order = { model, size, number, street, note, quantity }
  const form = useMessageForm({
    id: 'placuta',
    message: plaqueMessage(order),
    ready: () => {
      if (!missingPlaqueText(order)) return true
      setError(true)
      numberField.current?.focus()
      return false
    },
    emailSubject: EMAIL_SUBJECT,
    placement: 'plaque-form',
  })
  const total = size.price * quantity
  // The figure ticks when it changes, not on page load.
  const [firstTotal] = React.useState(total)

  // Whatever was typed or chosen before React took over the server's HTML.
  React.useEffect(() => {
    setNumber(numberField.current?.value ?? '')
    setStreet(streetField.current?.value ?? '')
    setNote(noteField.current?.value ?? '')
    const checked = form.ref.current?.querySelector<HTMLInputElement>('input[type="radio"]:checked')
    const chosen = plaqueSizes.find((item) => item.size === checked?.value)
    if (chosen) onSize(chosen)
    const pieces = form.ref.current?.querySelector<HTMLInputElement>('input[inputmode="numeric"]')
    setQuantity(Math.min(MAX_QUANTITY, Math.max(1, Number(pieces?.value) || 1)))
  }, [])

  React.useEffect(() => {
    Object.assign(plaqueDraft, order)
  })

  // Enter in one of the two short fields goes to the other while that one is
  // still empty, since a plaque usually has both. After that it sends the
  // order, except on touch screens: there the key is how people put the
  // keyboard away, with the details and the quantity still to come.
  const onEnter =
    (other: React.RefObject<HTMLInputElement | null>) =>
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== 'Enter') return
      if (event.repeat) event.preventDefault()
      else if (event.currentTarget.value.trim() && !other.current?.value.trim()) {
        event.preventDefault()
        other.current?.focus()
      } else if (window.matchMedia('(pointer: coarse)').matches) {
        event.preventDefault()
        event.currentTarget.blur()
      }
    }

  const errorId = 'placuta-eroare'
  const hintId = 'placuta-indicatie'
  const describedBy = error ? `${errorId} ${hintId}` : hintId

  return (
    <FormCard
      id={ORDER_FORM_ID}
      title="Comandați o plăcuță"
      formProps={form.formProps}
      className={className}
    >
      <fieldset className="mt-3 sm:mt-4">
        <legend className={labelClass}>Mărimea, în cm</legend>
        <div className="mt-1.5 grid grid-cols-4 gap-1.5 sm:gap-2">
          {plaqueSizes.map((item) => (
            <SizeOption
              key={item.size}
              item={item}
              checked={item.size === size.size}
              onChange={() => onSize(item)}
            />
          ))}
        </div>
      </fieldset>

      {/* One under the other on phones, so a long street name fits whole */}
      <div className="mt-3.5 grid gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
        <div>
          <label htmlFor="placuta-numar" className={labelClass}>
            Numărul casei
          </label>
          <input
            ref={numberField}
            id="placuta-numar"
            type="text"
            value={number}
            maxLength={40}
            placeholder="ex.: 35"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint={street.trim() ? 'done' : 'next'}
            aria-invalid={error || undefined}
            aria-describedby={describedBy}
            onChange={(event) => {
              setNumber(event.target.value)
              setError(false)
            }}
            onKeyDown={onEnter(streetField)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="placuta-strada" className={labelClass}>
            Strada
          </label>
          <input
            ref={streetField}
            id="placuta-strada"
            type="text"
            value={street}
            maxLength={60}
            placeholder="ex.: Str. Zorilor"
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint={number.trim() ? 'done' : 'next'}
            aria-invalid={error || undefined}
            aria-describedby={describedBy}
            onChange={(event) => {
              setStreet(event.target.value)
              setError(false)
            }}
            onKeyDown={onEnter(numberField)}
            className={fieldClass}
          />
        </div>
      </div>
      {error && <FieldError id={errorId}>Scrieți numărul casei, strada sau ambele.</FieldError>}
      <p id={hintId} className={`${hintClass} text-balance`}>
        Exact cum doriți să apară pe plăcuță, cu diacritice.
      </p>

      <div className="mt-3">
        <label htmlFor="placuta-detalii" className={labelClass}>
          Alte detalii
          <Optional />
        </label>
        <textarea
          ref={noteField}
          id="placuta-detalii"
          rows={2}
          value={note}
          maxLength={500}
          placeholder="ex.: altă mărime, alte culori, un simbol"
          aria-describedby="placuta-la-cerere"
          onChange={(event) => setNote(event.target.value)}
          className={`${fieldClass} resize-y py-2.5`}
        />
        <p id="placuta-la-cerere" className={hintClass}>
          Pentru altă mărime, logo sau design propriu, prețul îl stabilim prin ofertă gratuită.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-paper-line pt-4">
        <QuantityStepper value={quantity} onChange={setQuantity} label="Numărul de plăcuțe" />
        {/* Announced: pressing "+" changes nothing at the button itself. */}
        <p role="status" className="text-right leading-none">
          <span className="sr-only">Cantitate: {quantity}. Total: </span>
          <span
            key={total}
            className={`inline-block font-display text-3xl font-bold tabular-nums ${
              total === firstTotal ? '' : 'total-tick'
            }`}
          >
            {formatLei(total)}
          </span>
          <span className="mt-1.5 block text-sm text-zinc-600">fără livrare</span>
        </p>
      </div>
      {quantity === MAX_QUANTITY && (
        <p className="mt-2 text-sm text-zinc-600">
          Pentru mai multe plăcuțe, scrieți numărul la „Alte detalii”.
        </p>
      )}

      <MessageActions
        form={form}
        label="Trimiteți pe WhatsApp"
        openedText={
          <>
            Comanda ne ajunge numai după ce îl trimiteți de acolo. Dacă WhatsApp nu s-a deschis,
            copiați mesajul sau trimiteți-l pe email. {RESPONSE_TIME}
          </>
        }
      >
        Se deschide WhatsApp cu mesajul gata scris. Comanda ne ajunge numai după ce îl trimiteți
        de acolo. {RESPONSE_TIME.replace(/\.$/, '')}, cu termenul și costul livrării.
      </MessageActions>
    </FormCard>
  )
}

// One size, drawn to the same scale as the other three
function SizeOption({
  item,
  checked,
  onChange,
}: {
  item: PlaqueSize
  checked: boolean
  onChange: () => void
}) {
  const [width, height] = item.cm
  return (
    <label className="plaque-size relative flex cursor-pointer flex-col items-center rounded-xl border border-field-line px-0.5 pt-2.5 pb-2 text-center transition-colors hover:border-zinc-600 has-checked:border-amber-600 has-checked:bg-amber-50 has-checked:ring-1 has-checked:ring-amber-600 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-amber-400 has-focus-visible:shadow-[0_0_0_2px_var(--color-slate-900)]">
      <input
        type="radio"
        name="marime"
        value={item.size}
        checked={checked}
        onChange={onChange}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-xl opacity-0"
      />
      <svg viewBox="0 0 30 20" aria-hidden="true" className="h-auto w-[68%] max-w-14">
        <rect
          x={(30 - width) / 2}
          y={20 - height}
          width={width}
          height={height}
          rx="0.6"
          className={checked ? 'fill-slate-900' : 'fill-slate-900/35'}
        />
        <path
          d={`M${(30 - width) / 2 + 2.5} ${20 - height * 0.36}h${width - 5}`}
          strokeWidth="1"
          className={checked ? 'stroke-amber-400' : 'stroke-white/70'}
        />
      </svg>
      <span className="mt-2 text-[13px] leading-tight font-semibold whitespace-nowrap min-[380px]:text-sm sm:text-base">
        {width}&nbsp;×&nbsp;{height}
        <span className="sr-only"> cm,</span>
      </span>{' '}
      <span className="mt-0.5 text-[13px] leading-tight text-zinc-600 sm:text-sm">
        {formatLei(item.price)}
      </span>
    </label>
  )
}
