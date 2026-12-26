import type { ShopProduct } from '~/data/shop'
import { formatSize } from '~/data/shop'

// A bank card, the one size everybody knows by hand (ISO/IEC 7810 ID-1), in cm
const CARD = { width: 8.56, height: 5.4 }

// The piece next to a bank card, at one scale, on a 1 cm grid like the cutting
// bed's. All units are cm, so the drawing can't be out of scale. It shows the
// outer dimensions, not the shape.
export function SizeDrawing({ product }: { product: ShopProduct }) {
  const [first, second] = product.size
  const [width, height] = product.upright ? [second, first] : [first, second]
  // Whole cm, so the piece's edges fall on grid lines
  const left = 2
  const floor = 1 + Math.max(height, Math.ceil(CARD.height))
  const cardLeft = left + width + 2
  const viewWidth = cardLeft + CARD.width + 1.44
  const viewHeight = floor + 2
  // The same size on screen whatever the drawing's scale
  const font = viewWidth * 0.038
  const text = { fontSize: font, className: 'fill-zinc-700 font-sans font-semibold' }

  return (
    <figure>
      <svg
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        role="img"
        aria-label={`Piesa, ${formatSize(product.size)}, desenată la aceeași scară cu un card bancar de 8,6 × 5,4 cm.`}
        className="block w-full rounded-2xl border border-paper-line bg-paper"
      >
        <defs>
          <pattern id="size-grid" width="1" height="1" patternUnits="userSpaceOnUse">
            <path d="M1 0H0V1" fill="none" stroke="var(--color-paper-line)" strokeWidth="0.05" />
          </pattern>
        </defs>
        <rect width={viewWidth} height={viewHeight} fill="url(#size-grid)" />

        {/* The piece: cut along its outline as it scrolls into view (app.css) */}
        <rect
          x={left}
          y={floor - height}
          width={width}
          height={height}
          className="fill-amber-400/25"
        />
        <rect
          x={left}
          y={floor - height}
          width={width}
          height={height}
          pathLength={1}
          fill="none"
          className="size-cut stroke-orange-600"
          strokeWidth={viewWidth * 0.006}
        />
        <text x={left + width / 2} y={floor + font * 1.35} textAnchor="middle" {...text}>
          {width} cm
        </text>
        <text
          x={left - font * 0.55}
          y={floor - height / 2}
          textAnchor="middle"
          transform={`rotate(-90 ${left - font * 0.55} ${floor - height / 2})`}
          {...text}
        >
          {height} cm
        </text>

        <g transform={`translate(${cardLeft} ${floor - CARD.height})`}>
          <rect {...CARD} rx="0.32" className="fill-slate-900" />
          <rect x="0.95" y="1.85" width="1.15" height="0.9" rx="0.15" className="fill-amber-300" />
          <path d="M0.95 4.1H4.6M5.4 4.1H7.6" strokeWidth="0.22" className="stroke-white/40" />
        </g>
        <text x={cardLeft + CARD.width / 2} y={floor + font * 1.35} textAnchor="middle" {...text}>
          card bancar
        </text>
      </svg>
      <figcaption className="mt-3 text-sm leading-relaxed text-zinc-600">
        Dreptunghiul arată dimensiunile maxime, nu forma piesei. Un pătrățel are
        1&nbsp;cm, iar cardul bancar, la aceeași scară, 8,6&nbsp;×&nbsp;5,4&nbsp;cm.
      </figcaption>
    </figure>
  )
}
