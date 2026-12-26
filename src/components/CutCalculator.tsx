import * as React from 'react'
import {
  Anchors,
  ChoiceChips,
  FormCard,
  NoteField,
  PiecesRow,
  TextField,
  useEarlyValues,
} from '~/components/FormFields'
import { RequestActions } from '~/components/GiftRequest'
import { useMessageForm } from '~/components/MessageForm'
import { ACRYLIC_PRICE_PER_CM2, formatLei } from '~/data/business'
import {
  CALCULATOR_ID,
  cutAnchor,
  cutExamples,
  type CutRequest,
  MAX_ACRYLIC_MM,
  LARGE_CM,
  acrylicTypes,
  cutMessage,
  cutPrice,
  formatMeasure,
  missingInCut,
  largestThickness,
} from '~/utils/service-requests'

const fieldId = { width: 'taiere-lungime', height: 'taiere-latime' }

// The price of a piece from its sizes, at the published rate, and the request
// that goes with it. The values live in the page: the price examples set them
// and the drawing on the cutting bed follows them.
export function CutCalculator({
  values,
  onValues,
}: {
  values: CutRequest
  onValues: (change: Partial<CutRequest>) => void
}) {
  // Shown after a send was stopped, until the sizes can be read
  const [attempted, setAttempted] = React.useState(false)
  const price = cutPrice(values)
  const missing = missingInCut(values)
  const form = useMessageForm({
    id: 'taiere',
    message: cutMessage(values),
    ready: () => {
      if (!missing.length) return true
      setAttempted(true)
      document.getElementById(fieldId[missing[0]])?.focus()
      return false
    },
    emailSubject: 'Cerere ofertă - tăiere plexiglas',
    placement: 'cut-form',
  })
  useEarlyValues(form.ref, onValues)

  const size = (field: 'width' | 'height', name: string) => ({
    id: fieldId[field],
    field,
    inputMode: 'decimal' as const,
    maxLength: 12,
    unit: 'cm',
    value: values[field],
    error:
      attempted &&
      missing.includes(field) &&
      (values[field].trim() ? 'Scrieți doar numărul, în cm.' : `Scrieți ${name}.`),
    onValue: (value: string) => onValues({ [field]: value }),
  })

  return (
    <FormCard id={CALCULATOR_ID} title="Calculați prețul" formProps={form.formProps}>
      <Anchors ids={cutExamples.map(cutAnchor)} />
      {/* The price is already there, so Enter only goes on to the next field:
          sending with a size still to be typed would order the wrong piece. */}
      <div
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          event.preventDefault()
          if ((event.target as HTMLElement).id === fieldId.width) {
            document.getElementById(fieldId.height)?.focus()
          }
        }}
      >
        <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4">
          <TextField label="Lungimea" {...size('width', 'lungimea')} />
          <TextField label="Lățimea" {...size('height', 'lățimea')} />
        </div>
        {price && Math.max(price.width, price.height) > LARGE_CM && (
          <p className="mt-1.5 text-sm leading-snug text-zinc-600">
            Pentru piese mari, vă confirmăm în ofertă dacă le putem tăia.
          </p>
        )}
        <PiecesRow
          value={values.quantity}
          onChange={(quantity) => onValues({ quantity })}
          announce={false}
          className="mt-3.5"
        />
      </div>

      {/* Announced as a whole: the sizes and the pieces change nothing else a
          screen reader would hear. */}
      <div role="status" className="mt-3.5 rounded-xl bg-slate-900 p-4 text-white">
        {price ? (
          <>
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-zinc-300">Preț orientativ</span>
              <span className="font-display text-3xl leading-none font-bold tabular-nums text-amber-300">
                <span aria-hidden="true">≈ </span>
                {formatLei(price.total)}
              </span>
            </p>
            <p className="mt-2 text-sm leading-snug text-zinc-300">
              {formatMeasure(price.width)}&nbsp;×&nbsp;{formatMeasure(price.height)}&nbsp;cm ={' '}
              {formatMeasure(price.area)}&nbsp;cm²
              {values.quantity > 1 && <> × {values.quantity}&nbsp;buc.</>}, la{' '}
              {formatLei(ACRYLIC_PRICE_PER_CM2)}/cm²
            </p>
          </>
        ) : (
          <p className="text-sm text-zinc-300">
            {values.width.trim() && values.height.trim()
              ? 'Verificați dimensiunile: scrieți doar numărul, în centimetri (1200 mm = 120 cm).'
              : 'Scrieți lungimea și lățimea piesei, în centimetri.'}
          </p>
        )}
      </div>
      <p className="mt-1.5 text-sm leading-snug text-zinc-600">
        Prețul final vi-l confirmăm în oferta gratuită. Pentru cantități mari oferim reduceri.
      </p>

      <ChoiceChips
        legend="Tipul de plexiglas"
        name="tip"
        items={acrylicTypes}
        value={values.tip}
        onChange={(tip) => onValues({ tip })}
      />
      <TextField
        id="taiere-grosime"
        field="thickness"
        label="Grosimea"
        optional
        inputMode="decimal"
        maxLength={15}
        unit="mm"
        value={values.thickness}
        hint={
          largestThickness(values.thickness) > MAX_ACRYLIC_MM
            ? `Tăiem plexiglas de până la ${MAX_ACRYLIC_MM}\u00a0mm.`
            : undefined
        }
        onValue={(value) => onValues({ thickness: value })}
        className="mt-3.5"
      />
      <NoteField
        id="taiere-detalii"
        field="details"
        label="Detalii"
        optional
        value={values.details}
        placeholder="ex.: forma, culoarea, până când"
        hint="Aveți un fișier de design sau mai multe piese diferite? Lăsați dimensiunile goale și scrieți aici; fișierul îl adăugați în chat, după mesaj."
        onValue={(details) => onValues({ details })}
      />
      <RequestActions form={form} />
    </FormCard>
  )
}

// --- Cutting bed -----------------------------------------------------------

// ISO 216, portrait, in cm
const A4 = { width: 21, height: 29.7 }

// The piece on the cutting bed, next to a sheet of A4 paper at the same scale.
// The laser goes round it again whenever its size changes. It is the
// rectangle the price is worked out from, not the customer's shape, and the
// caption says so.
export function CutBed({ values }: { values: CutRequest }) {
  const price = cutPrice(values)
  // While a size is being retyped the last piece stays on the bed.
  const [size, setSize] = React.useState({ width: price?.width ?? 20, height: price?.height ?? 20 })
  React.useEffect(() => {
    if (!price) return
    const timer = setTimeout(() => setSize({ width: price.width, height: price.height }), 250)
    return () => clearTimeout(timer)
  }, [price?.width, price?.height])

  const { width, height } = size
  // A 16:9 frame that holds both, whatever the scale
  const gap = Math.max(width, height, A4.height) * 0.12
  const contentWidth = width + gap + A4.width
  const contentHeight = Math.max(height, A4.height)
  const snug = Math.max(contentHeight * 1.3, (contentWidth * 1.2 * 9) / 16)
  // The sheet's name goes inside it, or, when it is drawn too small for that,
  // beside it, where the frame then keeps room for it
  const roomy = A4.width > snug * 0.05 * 6.5
  const viewHeight = roomy ? snug : Math.max(contentHeight * 1.3, contentWidth * 0.84)
  const viewWidth = (viewHeight * 16) / 9
  const left = (viewWidth - contentWidth - (roomy ? 0 : 0.3 * viewHeight)) / 2
  const floor = (viewHeight + contentHeight) / 2 - viewHeight * 0.045
  const paperLeft = left + width + gap
  // In drawing units; larger on phones, where the drawing is small (app.css)
  const font = viewHeight * 0.05
  const label = { style: { '--font': `${font}px` } as React.CSSProperties }
  // A low piece has no room for its height label: that one then starts at the
  // floor, clear of the width label
  const low = height < font * 4.5
  const heightAt = low ? floor : floor - height / 2
  // Squares of 1, 5, 10 or 50 cm, so there are neither too many nor too few
  const cell = [1, 5, 10, 50].find((step) => viewHeight / step <= 40) ?? 100

  return (
    <figure>
      <div className="laser-bed relative p-2 max-lg:max-w-[calc(55svh*16/9+1.5rem)] sm:p-3 lg:p-4">
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          role="img"
          aria-label={`Piesa de ${formatMeasure(width)} × ${formatMeasure(height)} cm, desenată la aceeași scară cu o coală A4.`}
          className="block w-full rounded-lg bg-[#0b1222]"
        >
          <defs>
            <pattern id="bed-grid" width={cell} height={cell} patternUnits="userSpaceOnUse">
              <path
                d={`M${cell} 0H0V${cell}`}
                fill="none"
                stroke="#fff"
                strokeOpacity="0.09"
                strokeWidth={viewHeight * 0.003}
              />
            </pattern>
          </defs>
          <rect width={viewWidth} height={viewHeight} fill="url(#bed-grid)" />

          <g transform={`translate(${paperLeft} ${floor - A4.height})`}>
            <rect
              width={A4.width}
              height={A4.height}
              fill="none"
              stroke="#a1a1aa"
              strokeWidth={viewHeight * 0.004}
              strokeDasharray={`${viewHeight * 0.02} ${viewHeight * 0.014}`}
            />
          </g>
          <text
            x={paperLeft + (roomy ? A4.width / 2 : A4.width + font * 0.6)}
            y={floor - A4.height / 2}
            {...label}
            textAnchor={roomy ? 'middle' : 'start'}
            dominantBaseline="middle"
            className="bed-label fill-zinc-400 font-sans font-medium"
          >
            coală A4
          </text>

          <g key={`${width}x${height}`}>
            <rect
              x={left}
              y={floor - height}
              width={width}
              height={height}
              className="cut-piece fill-white/[0.13]"
            />
            <rect
              x={left}
              y={floor - height}
              width={width}
              height={height}
              pathLength={1}
              fill="none"
              strokeWidth={viewHeight * 0.009}
              className="cut-line"
            />
          </g>
          <text
            x={left + width / 2}
            y={floor + font * 1.6}
            {...label}
            textAnchor="middle"
            className="bed-label fill-white font-sans font-semibold"
          >
            {formatMeasure(width)} cm
          </text>
          <text
            x={left - font * 0.6}
            y={heightAt}
            {...label}
            textAnchor={low ? 'start' : 'middle'}
            transform={`rotate(-90 ${left - font * 0.6} ${heightAt})`}
            className="bed-label fill-white font-sans font-semibold"
          >
            {formatMeasure(height)} cm
          </text>
        </svg>
      </div>
      <figcaption className="mt-2.5 text-sm leading-snug text-zinc-400">
        Piesa și o coală A4, la aceeași scară. Prețul se calculează pe dreptunghiul în care încape
        piesa, indiferent de formă.
      </figcaption>
    </figure>
  )
}
