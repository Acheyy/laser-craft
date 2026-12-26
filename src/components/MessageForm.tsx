import * as React from 'react'
import { flushSync } from 'react-dom'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { buttonClass, textLink } from '~/components/ui'
import { WHATSAPP_CHAT_HREF, emailHref, whatsappHref } from '~/data/business'
import { trackEvent } from '~/utils/analytics'
import { copyText } from '~/utils/clipboard'

// What the forms that write a WhatsApp message share (address plaques, custom
// gifts): opening the chat, the mail or the clipboard with the message, and
// the note afterwards. Nothing is sent or stored from here.

export const labelClass = 'block text-sm font-semibold text-zinc-900'
export const fieldClass =
  'mt-1.5 block min-h-12 w-full rounded-xl border border-field-line bg-white px-3.5 text-base text-zinc-900 placeholder:text-zinc-500 transition-colors hover:border-zinc-600 aria-[invalid=true]:border-red-600'
export const hintClass = 'mt-1.5 text-sm leading-snug text-zinc-600'

export function Optional() {
  return <span className="font-normal text-zinc-600"> (opțional)</span>
}

export function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-red-700"
    >
      <Icon name="close" strokeWidth={2.25} className="h-4 w-4 shrink-0" />
      {children}
    </p>
  )
}

// A tap or click that lands twice must not open WhatsApp or the mail twice.
const DOUBLE_TAP_MS = 900

export function useMessageForm({
  id,
  message,
  ready,
  emailSubject,
  placement,
}: {
  // Prefix of the element ids
  id: string
  message: string
  // Shows what is missing and returns false, or true to go on
  ready: () => boolean
  emailSubject: string
  // Where on the site, for the click statistics
  placement: string
}) {
  const ref = React.useRef<HTMLFormElement>(null)
  // WhatsApp was opened with this very message; the note goes when it changes
  const [opened, setOpened] = React.useState('')
  const openedAt = React.useRef(0)

  // The phone's contact bar has its own WhatsApp button, with a general
  // message: it stays away while the form is on the screen (app.css).
  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      document.documentElement.toggleAttribute('data-order-form', entry.isIntersecting)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      document.documentElement.removeAttribute('data-order-form')
    }
  }, [])

  const doubled = () => {
    if (Date.now() - openedAt.current < DOUBLE_TAP_MS) return true
    openedAt.current = Date.now()
    return false
  }
  const track = (event: string) =>
    trackEvent(event, { placement, page_path: window.location.pathname })

  return {
    id,
    message,
    emailSubject,
    opened: opened === message,
    ref,
    formProps: {
      ref,
      // Pressed before the page is ready, the button opens the plain chat. The
      // text fields carry no name, so nothing typed can end up in an address.
      action: WHATSAPP_CHAT_HREF,
      target: '_blank',
      noValidate: true,
      // Otherwise a reload or Back restores some of the fields only, and the
      // next message would mix two orders.
      autoComplete: 'off',
      'data-placement': placement,
      // What is typed stays out of every link: GA4's enhanced measurement
      // reports outbound link URLs, so the text is only added here, on click.
      // On touch screens Enter in the quantity puts the keyboard away, as in
      // the text fields; on a desktop it sends.
      onKeyDown: (event: React.KeyboardEvent) => {
        const field = event.target
        if (
          event.key === 'Enter' &&
          field instanceof HTMLInputElement &&
          field.inputMode === 'numeric' &&
          window.matchMedia('(pointer: coarse)').matches
        ) {
          event.preventDefault()
          field.blur()
        }
      },
      onSubmit: (event: React.FormEvent) => {
        event.preventDefault()
        if (!ready() || doubled()) return
        window.open(whatsappHref(message), '_blank', 'noopener')
        flushSync(() => setOpened(message))
        document.getElementById(`${id}-deschis`)?.scrollIntoView({ block: 'nearest' })
        track('click_whatsapp')
      },
    },
    email: (event: React.MouseEvent) => {
      event.preventDefault()
      if (!ready() || doubled()) return
      window.open(emailHref(emailSubject, message), '_self')
      track('click_email')
    },
    ready,
  }
}

// The send button, the note under it, and the other two ways out
export function MessageActions({
  form,
  label,
  openedText,
  children,
}: {
  form: ReturnType<typeof useMessageForm>
  label: string
  // After WhatsApp was opened: whether the message was sent there is unknown
  // here, so the note asks
  openedText: React.ReactNode
  // Before that: what the button does
  children: React.ReactNode
}) {
  const { id, message, emailSubject } = form
  const [copied, setCopied] = React.useState(false)
  // The clipboard refused: the message is shown to copy by hand.
  const [manualCopy, setManualCopy] = React.useState(false)
  const manualField = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    if (!manualCopy) return
    manualField.current?.focus()
    manualField.current?.select()
  }, [manualCopy])

  const copy = async () => {
    if (!form.ready()) return
    if (!(await copyText(message))) {
      setManualCopy(true)
      return
    }
    setCopied(true)
    trackEvent('copy_order')
    setTimeout(() => setCopied(false), 2000)
  }

  const action = `inline-flex min-h-11 items-center gap-1.5 text-sm ${textLink}`

  return (
    <>
      <button type="submit" className={buttonClass('primary', 'lg', 'mt-3.5 w-full px-4!')}>
        <WhatsAppIcon className="h-5 w-5 shrink-0" />
        {label}
      </button>

      <div role="status">
        {form.opened && (
          <div
            id={`${id}-deschis`}
            className="cart-enter mt-3 rounded-xl bg-amber-50 p-3.5 text-[15px] leading-snug text-zinc-700 ring-1 ring-inset ring-amber-300"
          >
            <p className="font-semibold text-zinc-900">Ați trimis mesajul din WhatsApp?</p>
            <p className="mt-1">{openedText}</p>
          </div>
        )}
      </div>
      {!form.opened && <p className="mt-3 text-sm leading-snug text-zinc-600">{children}</p>}

      <div className="mt-1 flex flex-wrap gap-x-6">
        <a href={emailHref(emailSubject)} onClick={form.email} className={action}>
          <Icon name="mail" className="h-4 w-4 shrink-0" />
          Trimiteți pe email
        </a>
        {/* As wide as its longer label, so the row doesn't break under the
            finger */}
        <button type="button" onClick={copy} className={`${action} min-w-[8.25rem]`}>
          <Icon name={copied ? 'check' : 'copy'} className="h-4 w-4 shrink-0" />
          <span aria-live="polite">{copied ? 'Mesaj copiat' : 'Copiați mesajul'}</span>
        </button>
      </div>
      {manualCopy && (
        <div className="mt-2">
          <label htmlFor={`${id}-mesaj`} className={labelClass}>
            Selectați textul mesajului și <span className="whitespace-nowrap">copiați-l</span>
          </label>
          <textarea
            ref={manualField}
            id={`${id}-mesaj`}
            autoComplete="off"
            readOnly
            rows={8}
            value={message}
            className={`${fieldClass} py-2.5`}
          />
        </div>
      )}
    </>
  )
}
