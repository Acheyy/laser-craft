import { useRouter } from '@tanstack/react-router'
import * as React from 'react'
import { FieldError, Optional, fieldClass, hintClass, labelClass } from '~/components/MessageForm'
import { QuantityStepper } from '~/components/QuantityStepper'
import { selectOnFocus } from '~/utils/focus'

// Building blocks of the forms that write a WhatsApp message (MessageForm.tsx
// has the sending part): the card, choice chips, text fields, pieces.

// The number only goes into a message, so not the cart's 99.
export const MAX_PIECES = 9999

// White card on the amber sheet it was cut from, as in the other order blocks
export function FormCard({
  id,
  title,
  headingLevel: Heading = 'h2',
  formProps,
  className = '',
  children,
}: {
  // Target of the page's links to the form
  id: string
  title: string
  headingLevel?: 'h2' | 'h3'
  formProps: React.ComponentProps<'form'>
  className?: string
  children: React.ReactNode
}) {
  return (
    <div id={id} className={`relative ${className}`}>
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 sm:translate-x-2 sm:translate-y-2"
      />
      <form {...formProps} className="relative rounded-2xl bg-white p-4 text-zinc-900 sm:p-6">
        <Heading className="font-display text-xl leading-tight font-bold sm:text-2xl">
          {title}
        </Heading>
        {children}
      </form>
    </div>
  )
}

export type Choice = { id: string; label: string }

// Radio buttons as chips. `name` never holds anything typed: before the page
// is ready it could end up in the address (see MessageForm).
export function ChoiceChips({
  legend,
  name,
  items,
  value,
  onChange,
  className = 'mt-3.5',
}: {
  legend: React.ReactNode
  name: string
  items: readonly Choice[]
  value: string
  onChange: (id: string) => void
  className?: string
}) {
  return (
    <fieldset className={className}>
      <legend className={labelClass}>{legend}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {items.map((item) => (
          <label
            key={item.id}
            className="choice-chip relative inline-flex min-h-11 cursor-pointer items-center rounded-full border border-field-line px-4 text-[15px] font-semibold transition-colors hover:border-zinc-600 has-checked:border-slate-900 has-checked:bg-slate-900 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-amber-400 has-focus-visible:shadow-[0_0_0_2px_var(--color-slate-900)]"
          >
            <input
              type="radio"
              name={name}
              value={item.id}
              checked={item.id === value}
              onChange={() => onChange(item.id)}
              className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full opacity-0"
            />
            {item.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type FieldProps = {
  id: string
  // Key of the value in the form's state, to pick up early typing
  field: string
  label: React.ReactNode
  optional?: boolean
  hint?: React.ReactNode
  error?: React.ReactNode
  // Id of a text elsewhere that explains the field too
  describedBy?: string
  value: string
  onValue: (value: string) => void
  className?: string
}

const describe = (id: string, hint: unknown, error: unknown, unit?: unknown, other = '') =>
  [unit ? `${id}-unitate` : '', error ? `${id}-eroare` : '', hint ? `${id}-indicatie` : '', other]
    .filter(Boolean)
    .join(' ') || undefined

export function TextField({
  id,
  field,
  label,
  optional = false,
  hint,
  error,
  describedBy,
  value,
  onValue,
  className = '',
  unit,
  ...input
}: FieldProps & { unit?: string } & Omit<
    React.ComponentProps<'input'>,
    keyof FieldProps | 'onChange' | 'unit'
  >) {
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
        {optional && <Optional />}
      </label>
      <div className="relative">
        <input
          type="text"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          {...input}
          id={id}
          data-field={field}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describe(id, hint, error, unit, describedBy)}
          onChange={(event) => onValue(event.target.value)}
          {...(input.inputMode === 'decimal' ? selectOnFocus : undefined)}
          // On touch screens this key puts the keyboard away: the rest of the
          // form still comes. On a desktop Enter sends.
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            if (event.repeat) event.preventDefault()
            else if (window.matchMedia('(pointer: coarse)').matches) {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
          className={`${fieldClass} ${unit ? 'pr-11' : ''}`}
        />
        {unit && (
          // Hidden from browsing, but read as the field's description
          <span
            id={`${id}-unitate`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-zinc-600"
          >
            {unit}
          </span>
        )}
      </div>
      {error && <FieldError id={`${id}-eroare`}>{error}</FieldError>}
      {hint && (
        <p id={`${id}-indicatie`} className={hintClass}>
          {hint}
        </p>
      )}
    </div>
  )
}

export function NoteField({
  id,
  field,
  label,
  optional = false,
  hint,
  error,
  describedBy,
  value,
  onValue,
  className = 'mt-3',
  ...textarea
}: FieldProps & Omit<React.ComponentProps<'textarea'>, keyof FieldProps | 'onChange'>) {
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
        {optional && <Optional />}
      </label>
      <textarea
        rows={2}
        maxLength={800}
        {...textarea}
        id={id}
        data-field={field}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(id, hint, error, undefined, describedBy)}
        onChange={(event) => onValue(event.target.value)}
        className={`${fieldClass} resize-y py-2.5`}
      />
      {error && <FieldError id={`${id}-eroare`}>{error}</FieldError>}
      {hint && (
        <p id={`${id}-indicatie`} className={hintClass}>
          {hint}
        </p>
      )}
    </div>
  )
}

export function PiecesRow({
  value,
  onChange,
  announce = true,
  className = 'mt-4 border-t border-paper-line pt-4',
}: {
  value: number
  onChange: (value: number) => void
  // Off where the form announces the total together with the pieces
  announce?: boolean
  className?: string
}) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <span aria-hidden="true" className="text-sm font-semibold">
        Numărul de bucăți
      </span>
      <QuantityStepper value={value} onChange={onChange} max={MAX_PIECES} label="Numărul de bucăți" />
      {announce && (
        <p role="status" className="sr-only">
          Numărul de bucăți: {value}
        </p>
      )}
    </div>
  )
}

// The values of a request form. They start from `draft`, a module-level object
// that keeps them while the visitor looks at other pages of the site: page
// memory only, written in the browser's effects, gone with the tab.
export function useRequestValues<T extends object>(draft: T) {
  const [values, setValues] = React.useState(() => ({ ...draft }))
  const set = React.useCallback(
    (change: Partial<T>) => setValues((current) => ({ ...current, ...change })),
    [],
  )
  React.useEffect(() => {
    Object.assign(draft, values)
  })
  return [values, set] as const
}

// Whatever was typed or chosen before React took over the server's HTML.
export function useEarlyValues(
  form: React.RefObject<HTMLFormElement | null>,
  apply: (values: Record<string, string | number>) => void,
) {
  React.useEffect(() => {
    if (!form.current) return
    const values: Record<string, string | number> = {}
    for (const element of form.current.elements) {
      if (element instanceof HTMLInputElement && element.type === 'radio') {
        if (element.checked) values[element.name] = element.value
      } else if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        const field = element.dataset.field
        if (field) values[field] = element.value
        else if (element.inputMode === 'numeric') {
          values.quantity = Math.min(MAX_PIECES, Math.max(1, Number(element.value) || 1))
        }
      }
    }
    apply(values)
  }, [])
}

// A link from the price tables (/servicii) carries its size in the #anchor, and
// one from the portfolio its plaque model, so
// it also arrives in a new tab, or when it is tapped before that page is ready.
// The anchors are empty targets at the top of the form (for the scrolling),
// and the form then takes over the choice.
export function Anchors({ ids, className = '' }: { ids: string[]; className?: string }) {
  return ids.map((id) => (
    <span key={id} id={id} className={`absolute top-0 left-0 ${className}`} />
  ))
}

// Visits whose choice was already taken over: Back must not choose it again over
// what was changed since. Page memory, like the drafts.
const taken = new Set<string>()

export function useAnchorChoice<T>(
  items: readonly T[],
  anchorOf: (item: T) => string,
  apply: (item: T) => void,
) {
  const router = useRouter()
  React.useEffect(() => {
    const { hash, state } = router.latestLocation
    const item = items.find((item) => hash === anchorOf(item))
    const visit = state.__TSR_key ?? ''
    if (!item || taken.has(visit)) return
    taken.add(visit)
    apply(item)
  }, [])
}
