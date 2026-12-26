// What 1200 DPI means on the piece: one square millimetre, enlarged, with as
// many dots along its side as the laser can place (1200 / 25,4 ≈ 47).
const DOTS = 47

export function DpiScale() {
  return (
    <figure className="flex items-center gap-4 sm:gap-5">
      <svg
        viewBox={`-0.6 -0.6 ${DOTS + 1.2} ${DOTS + 1.2}`}
        aria-hidden="true"
        className="h-auto w-28 shrink-0 sm:w-36"
      >
        <defs>
          <pattern id="dpi-dots" width="1" height="1" patternUnits="userSpaceOnUse">
            <circle cx="0.5" cy="0.5" r="0.33" className="fill-amber-300" />
          </pattern>
        </defs>
        <rect width={DOTS} height={DOTS} fill="url(#dpi-dots)" />
        <rect width={DOTS} height={DOTS} fill="none" strokeWidth="0.5" className="stroke-amber-500" />
      </svg>
      <figcaption className="min-w-0 leading-relaxed text-zinc-300">
        <strong className="block font-display text-2xl leading-tight font-bold text-white">
          1&nbsp;mm, mărit
        </strong>
        1200&nbsp;DPI înseamnă aproximativ {DOTS} de puncte pe fiecare milimetru.
      </figcaption>
    </figure>
  )
}
