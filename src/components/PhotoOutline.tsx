// The laser follows the contours of the piece in a photo as it scrolls into
// view: the cut-outs first, the outline last, then the line cools off
// (app.css). The contours are traced from that very photo
// (scripts/trace-cut-paths.py), on a 1200-wide canvas of the photo's own
// ratio, so `slice` here and a centred object-cover line up. Its parent needs
// the class photo-traced and overflow-clip. Shown only where scroll-driven
// animation exists; elsewhere the photo is simply the photo.
export function PhotoOutline({ contours }: { contours: { height: number; paths: string[] } }) {
  return (
    <svg
      viewBox={`0 0 1200 ${contours.height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      fill="none"
      className="photo-outline pointer-events-none absolute inset-0 h-full w-full"
    >
      {contours.paths.map((d, index) => (
        <path key={index} d={d} pathLength={1} />
      ))}
    </svg>
  )
}
