import { useId, useRef, useState } from 'react'
import type * as React from 'react'
import { Icon } from '~/components/Icon'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import type { ShopProduct } from '~/data/shop'

// The product page's photo on the machine bed. On phones it is just high enough
// to leave the first screen to the order form (which is shorter without a text
// field): the middle square of the photo, where the piece is, its sides fading
// into the slate all the photos were shot on. Wide pieces (a name, "LOVE") use
// the full width instead.
// From lg the photo is nearly whole. The button opens all of it, as large as
// the screen allows.
export function ProductPhoto({
  product,
  ref,
}: {
  product: ShopProduct
  ref?: React.Ref<HTMLDivElement>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState(false)
  const openedAt = useRef(0)
  const titleId = useId()
  const [width, height] = product.size
  const wide = width / height >= 1.5

  return (
    <div className="laser-bed relative p-2 sm:p-3 lg:p-4">
      <div
        ref={ref}
        className={`relative overflow-hidden rounded-lg bg-slate-900 sm:h-80 lg:aspect-[4/5] lg:h-auto ${
          product.personalization
            ? 'h-[clamp(9.5rem,26svh,17rem)]'
            : 'h-[clamp(9.5rem,40svh,21rem)]'
        }`}
      >
        <ResponsiveImage
          name={product.image}
          alt={product.alt}
          sizes={`(min-width: 1280px) 448px, (min-width: 1024px) 384px, ${
            wide
              ? '92vw'
              : product.personalization
                ? '(min-width: 640px) 320px, clamp(152px, 26vh, 272px)'
                : '(min-width: 640px) 320px, clamp(152px, 40vh, 336px)'
          }`}
          priority
          style={product.photoY ? { objectPosition: `50% ${product.photoY}` } : undefined}
          className={`relative mx-auto h-full object-cover lg:aspect-auto lg:w-full ${
            wide ? 'w-full' : 'aspect-square w-auto'
          } ${product.material === 'lemn' ? 'photo-fade-edge' : 'photo-fade'}`}
        />
        <button
          type="button"
          aria-label="Măriți fotografia"
          aria-haspopup="dialog"
          onClick={() => {
            setOpened(true)
            openedAt.current = Date.now()
            dialog.current?.showModal()
          }}
          className="absolute right-2 bottom-2 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/70 text-white transition-colors hover:bg-slate-950"
        >
          <Icon name="expand" className="h-5 w-5" />
        </button>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        // Anywhere closes it, as people expect of an enlarged photo; but not
        // the second half of the double tap that opened it
        onClick={() => {
          if (Date.now() - openedAt.current > 400) dialog.current?.close()
        }}
        className="name-dialog m-auto max-h-none max-w-none overflow-visible bg-transparent p-0"
      >
        <h2 id={titleId} className="sr-only">
          Fotografia mărită: {product.name}
        </h2>
        {opened && (
          <ResponsiveImage
            name={product.image}
            alt={product.alt}
            sizes="(min-width: 768px) 75vh, 100vw"
            loading="eager"
            className="block h-auto max-h-[calc(100dvh-2rem)] w-auto max-w-[calc(100vw-1.5rem)] rounded-xl"
          />
        )}
        <button
          type="button"
          aria-label="Închideți fotografia"
          className="absolute top-2 right-2 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/70 text-white transition-colors hover:bg-slate-950"
        >
          <Icon name="close" className="h-6 w-6" />
        </button>
      </dialog>
    </div>
  )
}
