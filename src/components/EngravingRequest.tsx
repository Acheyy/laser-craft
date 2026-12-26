import * as React from 'react'
import {
  ChoiceChips,
  FormCard,
  NoteField,
  PiecesRow,
  TextField,
  useEarlyValues,
} from '~/components/FormFields'
import { RequestActions } from '~/components/GiftRequest'
import { useMessageForm } from '~/components/MessageForm'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { ACRYLIC_PRICE_PER_CM2, formatLei } from '~/data/business'
import {
  type EngravingRequest,
  engravingMaterials,
  engravingMessage,
  missingInEngraving,
} from '~/utils/service-requests'

export const ENGRAVING_FORM_ID = 'cerere'

export function EngravingForm({
  values,
  onValues,
}: {
  values: EngravingRequest
  onValues: (change: Partial<EngravingRequest>) => void
}) {
  const [error, setError] = React.useState(false)
  const form = useMessageForm({
    id: 'gravura',
    message: engravingMessage(values),
    ready: () => {
      if (!missingInEngraving(values)) return true
      setError(true)
      document.getElementById('gravura-obiect')?.focus()
      return false
    },
    emailSubject: 'Cerere ofertă - gravură laser',
    placement: 'engraving-form',
  })
  useEarlyValues(form.ref, onValues)

  return (
    <FormCard id={ENGRAVING_FORM_ID} title="Cereți ofertă pentru gravură" formProps={form.formProps}>
      <ChoiceChips
        legend="Pe ce gravăm"
        name="material"
        items={engravingMaterials}
        value={values.material}
        onChange={(material) => onValues({ material })}
        className="mt-3 sm:mt-4"
      />
      {/* Always there, so choosing a material moves nothing */}
      <p className="mt-2 text-sm leading-snug text-zinc-600">
        {values.material === 'plexiglas'
          ? `Plexiglasul la comandă costă ${formatLei(ACRYLIC_PRICE_PER_CM2)}/cm², tăiat sau gravat.`
          : 'Prețul îl stabilim după material, dimensiuni și cantitate.'}
      </p>
      <TextField
        id="gravura-obiect"
        field="object"
        label="Obiectul"
        maxLength={120}
        value={values.object}
        placeholder="ex.: placă 20 × 15 cm, trofeu"
        error={error && 'Scrieți ce obiect doriți să gravăm.'}
        onValue={(object) => {
          onValues({ object })
          setError(false)
        }}
        className="mt-3"
      />
      <TextField
        id="gravura-text"
        field="text"
        label="Textul de gravat"
        optional
        maxLength={200}
        value={values.text}
        placeholder="ex.: Maria și Andrei, 2027"
        onValue={(text) => onValues({ text })}
        className="mt-3"
      />
      <NoteField
        id="gravura-detalii"
        field="details"
        label="Detalii"
        optional
        value={values.details}
        placeholder="ex.: dimensiunile, până când aveți nevoie"
        hint="Aveți un logo sau un desen? Îl adăugați direct în chat, după mesaj."
        onValue={(details) => {
          onValues({ details })
          setError(false)
        }}
      />
      <PiecesRow value={values.quantity} onChange={(quantity) => onValues({ quantity })} />
      <RequestActions form={form} />
    </FormCard>
  )
}

// The laser engraves the way a printer prints: line by line. On load the
// finished piece appears under the moving line (app.css, .engrave-*). The
// photo is there from the first paint, only darker, and with reduced motion
// or no CSS animation it is simply the photo.
export function EngravingStage() {
  return (
    <div className="laser-bed relative p-2 max-lg:max-w-[calc(55svh*16/10+1.5rem)] sm:p-3 lg:p-4">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-[#3b2416]">
        <ResponsiveImage
          name="/img/products/gravura-lemn-detaliu-nume"
          alt="Detaliu de gravură laser pe lemn baițuit: numele „Nicolas”, fulgi de nea, un om de zăpadă și o căsuță"
          sizes="(min-width: 1280px) 650px, (min-width: 1024px) calc(100vw - 560px), (min-width: 640px) calc(100vw - 72px), 60vw"
          // The phone size is understated on purpose: the 800w file is sharp
          // enough on 3x screens and less than half the 1200w one.
          priority
          style={{ objectPosition: '50% 30%' }}
          className="h-full w-full object-cover"
        />
        <div aria-hidden="true" className="engrave-cover absolute inset-0" />
        <div aria-hidden="true" className="engrave-line absolute inset-x-0 top-0" />
      </div>
    </div>
  )
}
