import * as React from 'react'
import {
  ChoiceChips,
  FormCard,
  NoteField,
  PiecesRow,
  TextField,
  useEarlyValues,
} from '~/components/FormFields'
import { MessageActions, useMessageForm } from '~/components/MessageForm'
import { RESPONSE_TIME } from '~/data/business'
import {
  type GiftKind,
  giftDraft,
  giftKinds,
  giftMessage,
  missingInGift,
} from '~/utils/gift-request'

export const REQUEST_ID = 'cerere'

const detailsExample: Partial<Record<GiftKind['id'], string>> = {
  firma: 'ex.: brelocuri sau globuri, materialul, culorile, până când aveți nevoie',
  altceva: 'ex.: ce obiect doriți, materialul, culorile, mărimea',
}

// Asks for a price on anything the shop doesn't sell. The kind lives in the
// page, since the section for companies sets it too.
export function GiftRequestForm({
  kind,
  onKind,
  className = '',
}: {
  kind: GiftKind
  onKind: (kind: GiftKind) => void
  className?: string
}) {
  const [text, setText] = React.useState(() => giftDraft.text)
  const [details, setDetails] = React.useState(() => giftDraft.details)
  const [quantity, setQuantity] = React.useState(() => giftDraft.quantity)
  const [error, setError] = React.useState<'text' | 'details' | null>(null)

  const request = { kind, text, details, quantity }
  const form = useMessageForm({
    id: 'cadou',
    message: giftMessage(request),
    ready: () => {
      const missing = missingInGift(request)
      setError(missing)
      if (missing) document.getElementById(missing === 'text' ? 'cadou-text' : 'cadou-detalii')?.focus()
      return !missing
    },
    emailSubject: 'Cerere ofertă - cadou personalizat',
    placement: 'gift-form',
  })
  const choose = (id: string) => {
    const chosen = giftKinds.find((item) => item.id === id)
    if (chosen) onKind(chosen)
  }

  useEarlyValues(form.ref, (values) => {
    setText(String(values.text))
    setDetails(String(values.details))
    setQuantity(Number(values.quantity))
    choose(String(values.fel))
  })
  React.useEffect(() => {
    Object.assign(giftDraft, request)
  })

  return (
    <FormCard
      id={REQUEST_ID}
      title="Descrieți cadoul dorit"
      headingLevel="h3"
      formProps={form.formProps}
      className={className}
    >
      <ChoiceChips
        legend="Ce doriți"
        name="fel"
        items={giftKinds}
        value={kind.id}
        onChange={(id) => {
          choose(id)
          setError(null)
        }}
        className="mt-3 sm:mt-4"
      />
      <TextField
        id="cadou-text"
        field="text"
        label="Numele sau textul de pe piesă"
        value={text}
        maxLength={120}
        placeholder={kind.id === 'firma' ? 'ex.: numele firmei' : 'ex.: Maria'}
        error={error === 'text' && 'Scrieți textul dorit sau câteva detalii.'}
        onValue={(value) => {
          setText(value)
          if (error === 'text') setError(null)
        }}
        className="mt-3.5"
      />
      <NoteField
        id="cadou-detalii"
        field="details"
        label="Detalii"
        optional={kind.id !== 'altceva'}
        rows={3}
        value={details}
        placeholder={
          detailsExample[kind.id] ??
          'ex.: pentru cine este, culorile, mărimea, până când aveți nevoie'
        }
        error={error === 'details' && 'Scrieți ce obiect doriți.'}
        hint="Aveți o poză, o schiță sau un logo? Le adăugați direct în chat, după mesaj."
        onValue={(value) => {
          setDetails(value)
          setError(null)
        }}
      />
      <PiecesRow value={quantity} onChange={setQuantity} />
      <RequestActions form={form} />
    </FormCard>
  )
}

// The send button of every request for a price, and its notes
export function RequestActions({ form }: { form: ReturnType<typeof useMessageForm> }) {
  return (
    <MessageActions
      form={form}
      label="Cereți oferta pe WhatsApp"
      openedText={
        <>
          Cererea ne ajunge numai după ce îl trimiteți de acolo. Dacă WhatsApp nu s-a deschis,
          copiați mesajul sau trimiteți-l pe email. {RESPONSE_TIME}
        </>
      }
    >
      Se deschide WhatsApp cu mesajul gata scris. Cererea ne ajunge numai după ce îl trimiteți de
      acolo. {RESPONSE_TIME.replace(/\.$/, '')}, cu prețul și termenul.
    </MessageActions>
  )
}
