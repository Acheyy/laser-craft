import { Link } from '@tanstack/react-router'
import * as React from 'react'
import {
  ChoiceChips,
  FormCard,
  NoteField,
  PiecesRow,
  TextField,
  useEarlyValues,
  useRequestValues,
} from '~/components/FormFields'
import { RequestActions } from '~/components/GiftRequest'
import { Icon } from '~/components/Icon'
import { useMessageForm } from '~/components/MessageForm'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { Container, SectionHeader, buttonClass, textLinkDark } from '~/components/ui'
import { formatLei } from '~/data/business'
import { formatSize, linkedShopProduct } from '~/data/shop'
import {
  MAX_PLYWOOD_MM,
  MAX_WOOD_MM,
  missingInWood,
  woodDraft,
  woodLimit,
  woodMaterials,
  woodMessage,
} from '~/utils/service-requests'

export const WOOD_FORM_ID = 'cerere-lemn'

const globe = linkedShopProduct('glob-craciun-lemn-craiova')!

// Wood, plywood and MDF cutting has no page of its own: this section of
// /servicii (#taiere-laser-lemn) is where the menu, the footer and the home
// page lead. It takes nothing from the page around it, so it can become one.
export function WoodCutting() {
  return (
    // clip, not hidden: the digits drop along the page's scroll
    <section
      id="taiere-laser-lemn"
      className="relative -scroll-mt-4 overflow-clip bg-slate-900 py-12 text-white sm:py-16 lg:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:grid-rows-[auto_1fr] xl:gap-x-16">
          <div className="min-w-0">
            <SectionHeader
              dark
              title="Tăiere laser lemn, MDF, piele și textile"
              intro={
                <p>
                  La LaserCraft, în Craiova, tăiem laser placaj și MDF de până la {MAX_PLYWOOD_MM}
                  &nbsp;mm și lemn masiv de până la {MAX_WOOD_MM}&nbsp;mm. Facem decupaje pentru
                  decorațiuni, litere și tablouri, iar prețul se stabilește prin ofertă, după
                  material, dimensiuni și cantitate.
                </p>
              }
              className="mb-6! sm:mb-8!"
            />
            <a
              href={`#${WOOD_FORM_ID}`}
              className={buttonClass('outlineDark', 'md', 'mb-7 w-full sm:w-auto lg:hidden')}
            >
              Cereți ofertă pentru lemn sau MDF
              <Icon name="arrowRight" className="h-4 w-4 rotate-90" />
            </a>
            <WoodBoards />
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <WoodForm />
          </div>

          <div className="min-w-0 divide-y divide-white/15 border-y border-white/15">
            <Question title="Cât costă tăierea laser a lemnului?">
              <p>
                Prețul îl primiți printr-o ofertă gratuită, iar pentru cantități mari oferim
                reduceri. Ca reper, globul din placaj din imagine, de {formatSize(globe.size)},
                costă {formatLei(globe.price)} bucata.
              </p>
              <Link
                to="/magazin/$slug"
                params={{ slug: globe.slug }}
                aria-labelledby="reper-lemn"
                className="group mt-3 flex items-center gap-4"
              >
                <span className="block h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-800">
                  <ResponsiveImage
                    name={globe.image}
                    alt={globe.alt}
                    sizes="180px"
                    className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                </span>
                <span id="reper-lemn" className="min-w-0 [overflow-wrap:anywhere]">
                  <span className={textLinkDark}>{globe.name}</span>{' '}
                  <span className="mt-1 block text-sm text-zinc-300">
                    {globe.finish}, {formatLei(globe.price)}
                  </span>
                </span>
              </Link>
            </Question>
            <Question title="Ce se poate decupa din lemn, placaj sau MDF?">
              <p>
                Forme complexe și detaliate: decorațiuni, tablouri și litere, de la o singură piesă
                la serii mari. Pentru nume și inscripții 3D, vedeți{' '}
                <Link to="/litere-volumetrice" className={textLinkDark}>
                  literele volumetrice
                </Link>
                .
              </p>
            </Question>
            <Question title="Tăiați laser și piele, textile sau carton?">
              <p>
                Da: piele naturală și sintetică, textile și fetru, carton și hârtie. Scrieți-ne
                materialul și dimensiunile, iar noi vă răspundem cu prețul și termenul de execuție.
              </p>
            </Question>
          </div>
        </div>
      </Container>
    </section>
  )
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-5">
      <h3 className="text-lg leading-snug font-semibold text-white">{title}</h3>
      <div className="mt-1.5 leading-relaxed text-zinc-300">{children}</div>
    </div>
  )
}

// --- Thickness boards --------------------------------------------------------

const boards = [
  { id: 'placaj', name: 'Placaj', mm: MAX_PLYWOOD_MM },
  { id: 'mdf', name: 'MDF', mm: MAX_PLYWOOD_MM },
  { id: 'lemn', name: 'Lemn masiv', mm: MAX_WOOD_MM },
]

// Three boards seen from above and from the front edge, the edges at one scale.
// Each has its thickness cut out: the section shows through the digits, and the
// cut-out digits lie in front (generated content, so the number is read once).
function WoodBoards() {
  return (
    <figure>
      <ul className="wood-boards flex flex-wrap items-end gap-x-2.5 sm:gap-x-5">
        {boards.map((board) => (
          <li key={board.id} className={`wood-board wood-${board.id}`} style={{ '--mm': board.mm } as React.CSSProperties}>
            <div className="wood-face">
              <p className="text-sm leading-tight font-bold sm:text-lg">{board.name}</p>
              <p className="wood-cut font-display">
                <span className="sr-only">până la </span>
                <span className="wood-digits" data-digits={board.mm}>
                  {board.mm}
                </span>
                <span className="wood-unit">&nbsp;mm</span>
              </p>
            </div>
            <div aria-hidden="true" className="wood-edge" />
          </li>
        ))}
      </ul>
      <figcaption className="text-sm leading-snug text-zinc-400">
        Grosimile maxime la lemn, desenate la aceeași scară.
      </figcaption>
    </figure>
  )
}

// --- Request form ------------------------------------------------------------

function WoodForm() {
  const [values, setValues] = useRequestValues(woodDraft)
  const [error, setError] = React.useState(false)
  const limit = woodLimit(values)
  const form = useMessageForm({
    id: 'lemn',
    message: woodMessage(values),
    ready: () => {
      if (!missingInWood(values)) return true
      setError(true)
      document.getElementById('lemn-piesa')?.focus()
      return false
    },
    emailSubject: 'Cerere ofertă - tăiere laser lemn, MDF, piele sau textile',
    placement: 'wood-form',
  })
  useEarlyValues(form.ref, setValues)

  return (
    <FormCard
      id={WOOD_FORM_ID}
      title="Cereți ofertă pentru tăiere"
      headingLevel="h3"
      formProps={form.formProps}
    >
      <ChoiceChips
        legend="Materialul"
        name="material"
        items={woodMaterials}
        value={values.material}
        onChange={(material) => setValues({ material })}
        className="mt-3 sm:mt-4"
      />
      <TextField
        id="lemn-piesa"
        field="object"
        label="Ce doriți să tăiem"
        maxLength={120}
        value={values.object}
        placeholder="ex.: litere, un tablou decupat"
        error={error && 'Scrieți ce doriți să tăiem.'}
        onValue={(object) => {
          setValues({ object })
          setError(false)
        }}
        className="mt-3.5"
      />
      <div className="mt-3 grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
        <TextField
          id="lemn-dimensiuni"
          field="size"
          label="Dimensiunile"
          maxLength={60}
          value={values.size}
          placeholder="30 × 40"
          unit="cm"
          describedBy="lemn-limite"
          onValue={(size) => setValues({ size })}
        />
        <TextField
          id="lemn-grosime"
          field="thickness"
          label="Grosimea"
          inputMode="decimal"
          maxLength={15}
          value={values.thickness}
          unit="mm"
          describedBy="lemn-limite"
          onValue={(thickness) => setValues({ thickness })}
        />
      </div>
      {/* Always there, so the hint moves nothing */}
      <p id="lemn-limite" role="status" className="mt-1.5 text-sm leading-snug text-zinc-600">
        {limit ? (
          <>
            Tăiem {limit.order} de până la {limit.max}&nbsp;mm.
          </>
        ) : (
          'Nu le știți încă? Lăsați-le goale.'
        )}
      </p>
      <NoteField
        id="lemn-detalii"
        field="details"
        label="Detalii"
        optional
        value={values.details}
        placeholder="ex.: culoarea, până când aveți nevoie"
        hint="Aveți un desen sau o poză? Le adăugați direct în chat, după mesaj."
        onValue={(details) => {
          setValues({ details })
          setError(false)
        }}
      />
      <PiecesRow value={values.quantity} onChange={(quantity) => setValues({ quantity })} />
      <RequestActions form={form} />
    </FormCard>
  )
}
