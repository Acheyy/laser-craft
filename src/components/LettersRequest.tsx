import * as React from 'react'
import {
  ChoiceChips,
  FormCard,
  NoteField,
  TextField,
  useEarlyValues,
} from '~/components/FormFields'
import { RequestActions } from '~/components/GiftRequest'
import { useMessageForm } from '~/components/MessageForm'
import {
  type LettersRequest,
  LARGE_CM,
  formatMeasure,
  hasEventDate,
  letterMaterials,
  letterUses,
  lettersMessage,
  missingInLetters,
  parseCm,
} from '~/utils/service-requests'

export const LETTERS_FORM_ID = 'cerere'

export function LettersForm({
  values,
  onValues,
}: {
  values: LettersRequest
  onValues: (change: Partial<LettersRequest>) => void
}) {
  const [error, setError] = React.useState(false)
  const form = useMessageForm({
    id: 'litere',
    message: lettersMessage(values),
    ready: () => {
      if (!missingInLetters(values)) return true
      setError(true)
      document.getElementById('litere-text')?.focus()
      return false
    },
    emailSubject: 'Cerere ofertă - litere volumetrice',
    placement: 'letters-form',
  })
  useEarlyValues(form.ref, onValues)
  const company = values.use === 'firma'
  const height = parseCm(values.height)

  return (
    <FormCard id={LETTERS_FORM_ID} title="Cereți ofertă pentru litere" formProps={form.formProps}>
      <ChoiceChips
        legend="Pentru ce"
        name="use"
        items={letterUses}
        value={values.use}
        onChange={(use) => onValues({ use })}
        className="mt-3 sm:mt-4"
      />
      <TextField
        id="litere-text"
        field="text"
        label="Textul"
        maxLength={160}
        value={values.text}
        placeholder={company ? 'ex.: numele firmei' : 'ex.: numele mirilor, inițialele'}
        hint="Exact cum doriți să apară, cu diacritice."
        error={error && 'Scrieți textul dorit.'}
        onValue={(text) => {
          onValues({ text })
          setError(false)
        }}
        className="mt-3.5"
      />
      <div className="mt-3 grid grid-cols-2 items-end gap-3">
        <TextField
          id="litere-inaltime"
          field="height"
          label="Înălțimea"
          optional
          inputMode="decimal"
          maxLength={12}
          unit="cm"
          value={values.height}
          placeholder="ex.: 20"
          onValue={(height) => onValues({ height })}
        />
        <TextField
          id="litere-data"
          field="date"
          label={hasEventDate(values.use) ? 'Data' : 'Termenul'}
          optional
          maxLength={40}
          value={values.date}
          placeholder="ex.: 14 mai"
          onValue={(date) => onValues({ date })}
        />
      </div>
      {height && height > LARGE_CM && (
        <p className="mt-1.5 text-sm leading-snug text-zinc-600">
          Pentru litere mari, vă confirmăm în ofertă dacă le putem realiza.
        </p>
      )}
      <ChoiceChips
        legend="Materialul"
        name="material"
        items={letterMaterials}
        value={values.material}
        onChange={(material) => onValues({ material })}
      />
      <p className="mt-2 text-sm leading-snug text-zinc-600">
        Prețul îl stabilim după dimensiuni, material și design.
      </p>
      <NoteField
        id="litere-detalii"
        field="details"
        label="Detalii"
        optional
        value={values.details}
        placeholder="ex.: culoarea, unde se montează, câte seturi"
        hint="Aveți un logo sau o schiță? Le adăugați direct în chat, după mesaj."
        onValue={(details) => onValues({ details })}
      />
      <RequestActions form={form} />
    </FormCard>
  )
}

// --- Letters to scale ------------------------------------------------------

export const letterHeights = [10, 20, 30, 50]

// "ABC" in the site's heading font (Bricolage Grotesque 750), as outlines, so
// the height is exact: capitals are 100 units high, the baseline is at 0.
const ABC =
  'M1.2 0 35 -100H66.2L100 0H74.8L51.2 -81.4H49.8L26.1 0ZM20.2 -18.5V-34.8H84.1V-18.5ZM110.8 0V-100H151.3Q160.5 -100 167.8 -98.3Q175.1 -96.7 180.1 -93.4Q185.2 -90.2 187.9 -85.3Q190.5 -80.5 190.5 -73.8Q190.5 -67.9 188 -63.1Q185.5 -58.3 180.1 -55.5Q174.6 -52.6 165.8 -51.7V-50Q180.8 -49.2 187.7 -43Q194.6 -36.7 194.6 -26.2Q194.6 -17.4 190.1 -11.7Q185.5 -5.9 176.8 -3Q168.1 0 155.1 0ZM133.7 -18.6H154.1Q162.8 -18.6 167.3 -21.5Q171.7 -24.4 171.7 -30.2Q171.7 -36.5 166.5 -39.6Q161.3 -42.7 150.8 -42.7H133.7ZM133.7 -58.2H148.4Q158.1 -58.2 162.9 -61.2Q167.8 -64.2 167.8 -70.2Q167.8 -75.9 163.3 -78.7Q158.8 -81.5 149.9 -81.5H133.7ZM253.6 2.1Q241.4 2.1 232.3 -1.7Q223.2 -5.5 217.2 -12.5Q211.2 -19.5 208.3 -28.9Q205.4 -38.3 205.4 -49.4Q205.4 -60.9 208.4 -70.5Q211.4 -80.2 217.3 -87.3Q223.3 -94.4 232.1 -98.3Q240.9 -102.1 252.9 -102.1Q262.9 -102.1 270.4 -99.3Q278 -96.5 282.9 -91.6Q287.9 -86.7 290.1 -80.1Q292.3 -73.5 291.7 -65.9L270.3 -62.3Q270.4 -68.9 268.2 -73.5Q266.1 -78 262 -80.5Q257.9 -83 252.1 -83Q247.3 -83 243.2 -81.1Q239.1 -79.2 236.1 -75.2Q233 -71.2 231.4 -65.1Q229.7 -58.9 229.7 -50.6Q229.7 -39.8 232.6 -32.3Q235.4 -24.7 240.9 -20.8Q246.4 -17 254.1 -17Q261.5 -17 265.8 -20.2Q270.1 -23.5 272 -29.2Q273.9 -34.8 273.5 -41.7L295 -39.2Q295.4 -30.9 293.4 -23.5Q291.4 -16.1 286.4 -10.2Q281.5 -4.4 273.4 -1.1Q265.3 2.1 253.6 2.1Z'

const PERSON = 170

// Letters on a wall beside a person of 1,70 m, all in cm. "ABC" stands for the
// text: this shows the height only, never the customer's own letters.
export function LetterScale({ height: text }: { height: string }) {
  const height = parseCm(text) ?? 20
  const lettersLeft = 122
  // The wall holds letters of up to a metre; for taller ones it grows
  const width = Math.max(510, lettersLeft + 3.02 * height + 115)
  const view = { width, height: (width * 228) / 510 }
  const floor = view.height - 12
  // On the wall at the height of the eyes, the tall ones standing on the floor
  const baseline = floor - Math.max(0, Math.min(125 - height / 2, 125))
  const scale = height / 100

  return (
    <figure>
      <svg
        viewBox={`0 0 ${view.width} ${view.height}`}
        role="img"
        aria-label={`Litere de ${formatMeasure(height)} cm lângă o persoană de 1,70 m, la aceeași scară.`}
        className="block w-full rounded-2xl bg-paper ring-1 ring-inset ring-paper-line"
      >
        <rect y={floor} width={view.width} height={view.height - floor} className="fill-paper-line" />
        <g transform={`translate(62 ${floor})`} className="fill-slate-400">
          {/* Head and body: 170 cm from the floor to the top of the head */}
          <circle cy={-PERSON + 11.5} r="11.5" />
          <path d="M-22 -138q0 -7 8 -7h28q8 0 8 7v54q0 5 -4.5 5t-4.5 -5v-38h-1.5v116q0 6 -6 6t-6 -6v-66h-2v66q0 6 -6 6t-6 -6v-116h-1.5v38q0 5 -4.5 5t-4.5 -5z" />
        </g>
        <text
          x="62"
          y={floor - PERSON - 9}
          textAnchor="middle"
          className="fill-zinc-700 font-sans text-[13px] font-semibold max-sm:text-[18px]"
        >
          1,70 m
        </text>

        {/* Scaled as a group, which animates in every browser. The offset copies
            are the thickness of the letters. */}
        <g transform={`translate(${lettersLeft} ${baseline})`}>
          <g className="letters-scale" style={{ transform: `scale(${scale})` }}>
            <path d={ABC} transform="translate(10 -4)" className="fill-black/10" />
            {[6, 4.5, 3, 1.5].map((depth) => (
              <path key={depth} d={ABC} transform={`translate(${depth} ${-depth * 0.7})`} className="fill-orange-600" />
            ))}
            <path d={ABC} className="fill-amber-400" />
          </g>
        </g>
        <g
          transform={`translate(${lettersLeft + 302 * scale + 12} ${baseline})`}
          className="stroke-zinc-600"
        >
          <path d={`M-4 0H4M0 0V${-height}M-4 ${-height}H4`} fill="none" strokeWidth="0.9" />
        </g>
        <text
          x={lettersLeft + 302 * scale + 20}
          y={baseline - height / 2 + 5}
          className="fill-zinc-900 font-sans text-[15px] font-bold max-sm:text-[19px]"
        >
          {formatMeasure(height)} cm
        </text>
      </svg>
      <figcaption className="mt-3 text-sm leading-relaxed text-zinc-600">
        Litere mari de {formatMeasure(height)}&nbsp;cm lângă o persoană de 1,70&nbsp;m, la aceeași
        scară.
      </figcaption>
    </figure>
  )
}
