import type * as React from 'react'
import { Icon } from '~/components/Icon'
import { goToOrder } from '~/components/PlaqueOrder'
import { buttonClass } from '~/components/ui'
import { formatLei } from '~/data/business'
import { ORDER_STAGE_ID, type PlaqueSize, plaqueSizes } from '~/utils/plaque-order'

// The four standard sizes next to a sheet of A4 paper: the price table, and a
// drawing of the chosen size to scale. The size chosen here is the one in the
// order form.

// ISO 216, landscape, in cm
const A4 = { width: 29.7, height: 21 }

// Only where the paper size is within a centimetre of the plaque
const paperNote: Record<string, string> = {
  '20×15': 'aproape cât o coală A5 (21\u00a0×\u00a014,8\u00a0cm)',
  '30×20': 'aproape cât o coală A4 (29,7\u00a0×\u00a021\u00a0cm)',
}

const decimal = (value: number) => String(value).replace('.', ',')

export function PlaqueSizes({
  size,
  onSize,
}: {
  size: PlaqueSize
  onSize: (size: PlaqueSize) => void
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-14">
      <PlaqueScale size={size} />
      <div>
        <div className="overflow-hidden rounded-2xl border border-paper-line">
          <table className="w-full text-left">
            <caption className="sr-only">
              Prețuri plăcuțe de adresă din plexiglas pe 2 straturi
            </caption>
            <thead className="bg-paper text-sm font-semibold text-zinc-600">
              <tr>
                <th scope="col" className="py-2.5 pl-4 sm:pl-5">
                  Dimensiune
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Preț
                </th>
                <th scope="col" className="w-0 py-2.5 pr-3 max-[309px]:hidden sm:pr-4">
                  <span className="sr-only">Alegere</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-line">
              {plaqueSizes.map((item) => {
                const chosen = item.size === size.size
                const note = paperNote[item.cm.join('×')]
                return (
                  <tr key={item.size} className={chosen ? 'bg-amber-50' : undefined}>
                    <th scope="row" className="py-3 pl-4 font-normal text-zinc-600 sm:pl-5">
                      <span className="block font-semibold whitespace-nowrap text-zinc-900 sm:text-lg">
                        {item.size}
                      </span>
                      {note && <span className="block text-sm leading-snug">{note}</span>}
                    </th>
                    <td className="px-3 py-3 text-right text-lg font-bold whitespace-nowrap text-zinc-900 sm:text-xl">
                      {formatLei(item.price)}
                    </td>
                    <td className="py-3 pr-3 text-right max-[309px]:hidden sm:pr-4">
                      <button
                        type="button"
                        aria-pressed={chosen}
                        aria-label={`${chosen ? 'Aleasă' : 'Alegeți'}: ${item.size}`}
                        onClick={() => onSize(item)}
                        className={`inline-flex min-h-11 w-24 items-center max-[339px]:w-20 justify-center gap-1.5 rounded-xl border text-sm font-semibold transition-colors ${
                          chosen
                            ? 'border-transparent bg-slate-900 text-white'
                            : 'border-field-line bg-white text-zinc-900 hover:border-zinc-600'
                        }`}
                      >
                        {chosen && <Icon name="check" strokeWidth={2.5} className="h-4 w-4" />}
                        {chosen ? 'Aleasă' : 'Alegeți'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {/* To the photo above the form, so the chosen model is in sight too */}
        <a
          href={`#${ORDER_STAGE_ID}`}
          onClick={() => goToOrder()}
          className={buttonClass('primary', 'md', 'mt-4 w-full')}
        >
          Comandați {size.size}
          <span aria-hidden="true">·</span> {formatLei(size.price)}
        </a>
      </div>
    </div>
  )
}

// All units are cm, so the drawing can't be out of scale. The chosen plaque is
// filled, the others are outlines from the same corner.
function PlaqueScale({ size }: { size: PlaqueSize }) {
  const [width, height] = size.cm
  const left = 3.4
  const floor = 23
  const paperLeft = left + 30 + 2.6
  const view = { width: paperLeft + A4.width + 1.3, height: floor + 4 }
  // In drawing units, so larger on phones, where the drawing is small
  const label = { className: 'fill-zinc-700 font-sans text-[2.8px] font-semibold sm:text-[2.3px]' }

  return (
    <figure>
      <svg
        viewBox={`0 0 ${view.width} ${view.height}`}
        role="img"
        aria-label={`Plăcuța de ${size.size}, desenată la aceeași scară cu o coală A4 de 29,7 × 21 cm.`}
        className="block w-full rounded-2xl bg-paper ring-1 ring-inset ring-paper-line"
      >
        <defs>
          <pattern id="plaque-grid" width="1" height="1" patternUnits="userSpaceOnUse">
            <path d="M1 0H0V1" fill="none" stroke="var(--color-field-line)" strokeOpacity="0.4" strokeWidth="0.1" />
          </pattern>
        </defs>
        <rect width={view.width} height={view.height} fill="url(#plaque-grid)" />

        {plaqueSizes.map((item) => (
          <rect
            key={item.size}
            x={left}
            y={floor - item.cm[1]}
            width={item.cm[0]}
            height={item.cm[1]}
            fill="none"
            strokeWidth="0.14"
            strokeDasharray="0.7 0.5"
            className="stroke-zinc-500"
          />
        ))}
        {/* One 1 × 1 cm square scaled up, since a transform animates in every
            browser */}
        <g transform={`translate(${left} ${floor})`}>
          <rect
            y="-1"
            width="1"
            height="1"
            className="plaque-scale fill-slate-900"
            style={{ transform: `scale(${width}, ${height})` } as React.CSSProperties}
          />
        </g>
        <rect
          key={size.size}
          x={left}
          y={floor - height}
          width={width}
          height={height}
          pathLength={1}
          fill="none"
          strokeWidth="0.35"
          className="size-cut stroke-amber-500"
        />
        <text x={left + width / 2} y={floor + 2.7} textAnchor="middle" {...label}>
          {width} cm
        </text>
        <text
          x={left - 0.7}
          y={floor - height / 2}
          textAnchor="middle"
          transform={`rotate(-90 ${left - 0.7} ${floor - height / 2})`}
          {...label}
        >
          {height} cm
        </text>

        <g transform={`translate(${paperLeft} ${floor - A4.height})`}>
          <rect {...A4} strokeWidth="0.1" className="fill-white stroke-zinc-400" />
          <path
            d="M3 4h16M3 6.6h23.7M3 9.2h23.7M3 11.8h23.7M3 14.4h20M3 17h11"
            strokeWidth="0.5"
            className="stroke-zinc-200"
          />
        </g>
        <text x={paperLeft + A4.width / 2} y={floor + 2.7} textAnchor="middle" {...label}>
          coală A4
        </text>
      </svg>
      <figcaption className="mt-3 text-sm leading-relaxed text-zinc-600">
        Plăcuța aleasă și o coală A4 ({decimal(A4.width)}&nbsp;×&nbsp;{A4.height}&nbsp;cm), la
        aceeași scară. Un pătrățel are 1&nbsp;cm.
      </figcaption>
    </figure>
  )
}
