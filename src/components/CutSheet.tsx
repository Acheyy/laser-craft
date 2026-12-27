import type * as React from 'react'
import sheet from '~/assets/foaie.svg?url'
import sizes from '~/data/cut-sheet.gen.json'

// First screen of /despre-noi: a sheet of amber acrylic as it is left on the
// laser's bed. The pieces are the contours of real works, traced from their
// photos (scripts/trace-cut-paths.py, scripts/cut-sheet.ts); the workshop's
// figures are cut through the same sheet, as text. On load two of the pieces
// come up out of their holes (.sheet-* in app.css).
const WIDTH = 780
const HEIGHT = 434

type Placed = { id: keyof typeof sizes; x: number; y: number; width: number }

const lifted: Placed[] = [
  { id: 'numar', x: 44, y: 42, width: 258 },
  { id: 'inima', x: 588, y: 246, width: 158 },
]
// Cut, but still in their places
const inPlace: Placed[] = [
  { id: 'love', x: 352, y: 40, width: 378 },
  { id: 'placuta', x: 352, y: 232, width: 200 },
]

const frame = ({ id, x, y, width }: Placed) => ({
  x,
  y,
  width,
  height: (width * sizes[id].height) / sizes[id].width,
})
const step = (index: number) => ({ '--step': index }) as React.CSSProperties

export function CutSheet({
  figures,
  className = '',
}: {
  figures: ReadonlyArray<{ value: string; label: string }>
  className?: string
}) {
  return (
    <div className={`cut-plate relative ${className}`}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        aria-hidden="true"
        className="relative block h-auto w-full overflow-visible"
      >
        {inPlace.map((piece) => (
          // The same line on both, whatever the scale of their drawings
          <g key={piece.id} strokeWidth={(2 * sizes[piece.id].width) / piece.width}>
            <use href={`${sheet}#${piece.id}`} {...frame(piece)} className="sheet-kerf-light" />
            <use href={`${sheet}#${piece.id}`} {...frame(piece)} className="sheet-kerf" />
          </g>
        ))}
        {lifted.map((piece, index) => (
          <g key={piece.id} style={step(index)}>
            <use href={`${sheet}#${piece.id}-gol`} {...frame(piece)} className="sheet-edge" />
            <use href={`${sheet}#${piece.id}-gol`} {...frame(piece)} className="sheet-hole" />
            <use href={`${sheet}#${piece.id}-gol`} {...frame(piece)} className="sheet-cast" />
            <g className="sheet-piece">
              <use href={`${sheet}#${piece.id}`} {...frame(piece)} className="sheet-side" />
              <use href={`${sheet}#${piece.id}`} {...frame(piece)} className="sheet-top" />
            </g>
          </g>
        ))}
      </svg>
      {/* Equal gaps between the figures, on two rows with enlarged text */}
      <dl className="relative flex flex-wrap justify-between gap-x-2 gap-y-3 px-4 pb-4 sm:gap-x-4 sm:px-6 sm:pb-6 lg:px-8 lg:pb-8">
        {figures.map((figure) => (
          <div key={figure.label} className="flex w-min flex-col-reverse justify-end md:max-lg:w-auto">
            <dt className="mt-0.5 text-xs leading-snug font-semibold sm:text-base lg:max-xl:text-sm">{figure.label}</dt>
            <dd className="font-display text-[1.6rem] leading-none font-bold max-[374px]:text-2xl sm:text-[2.6rem] lg:max-xl:text-[2rem]">{figure.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
