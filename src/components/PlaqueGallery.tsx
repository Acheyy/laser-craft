import type * as React from 'react'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { goToOrder } from '~/components/PlaqueOrder'
import { IdeaCard } from '~/components/ProductCards'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { whatsappHref } from '~/data/business'
import { getProduct } from '~/data/products'
import { ORDER_STAGE_ID, type PlaqueModel, plaqueModels } from '~/utils/plaque-order'

// The model gallery of /placute-adresa. The three plaques of the price list
// are chosen here and ordered in the form at the top; the other builds are
// asked about on WhatsApp.

const product = getProduct('/placute-adresa')

type Photo = { image: ImageName; alt: string; position?: string; onWhite?: boolean; whole?: boolean }

const houseNumber = {
  title: 'Număr de casă cu model floral',
  description:
    'Cifrele casei decupate într-o bandă de plexiglas, cu model floral tăiat laser. Prețul, prin ofertă gratuită.',
  meta: 'Plexiglas negru',
  photo: {
    image: '/img/products/numar-casa-plexiglas-negru-model-floral',
    alt: 'Număr de casă 32 din plexiglas negru, cu cifre decupate și model floral tăiat laser',
  } satisfies Photo,
}

const metalPlate = {
  title: 'Plăcuță din metal decupată laser',
  description:
    'Proiect unicat din portofoliu, cu pictograma casei și textul decupate laser; nu face parte din oferta standard.',
  meta: 'Oțel vopsit mat',
  photo: {
    image: '/img/products/placuta-adresa-metal-decupat',
    alt: 'Plăcuță de adresă din oțel vopsit negru mat, decupată laser, cu siluetă de casă și text personalizat',
  } satisfies Photo,
}

const actionClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-semibold transition-colors sm:w-auto sm:gap-2 sm:px-4'

export function PlaqueGallery({
  model,
  onModel,
}: {
  model: PlaqueModel
  onModel: (model: PlaqueModel) => void
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-6">
      {plaqueModels.map((item) => {
        const chosen = item.id === model.id
        return (
          <li key={item.id}>
            <GalleryCard {...item} photo={item.gallery}>
              {/* A link, so it leads to the form before the page is ready too */}
              <a
                href={`#${ORDER_STAGE_ID}`}
                onClick={() => goToOrder(() => onModel(item))}
                aria-label={`${chosen ? 'Model ales' : 'Alegeți modelul'}: ${item.title}`}
                className={`${actionClass} ${
                  chosen
                    ? 'border-transparent bg-amber-100 text-amber-950 hover:bg-amber-200'
                    : 'border-transparent bg-slate-900 text-white hover:bg-slate-700'
                }`}
              >
                {chosen && <Icon name="check" strokeWidth={2.5} className="h-4 w-4 shrink-0" />}
                {chosen ? 'Model ales' : 'Alegeți modelul'}
              </a>
            </GalleryCard>
          </li>
        )
      })}
      <li>
        <GalleryCard {...houseNumber}>
          <a
            href={whatsappHref(
              `${product.whatsappMessage} Modelul: ${houseNumber.title} (plexiglas negru).`,
            )}
            target="_blank"
            rel="noopener"
            data-placement="model-card"
            aria-label={`Cereți ofertă pe WhatsApp: ${houseNumber.title}`}
            className={`${actionClass} border-field-line bg-white text-zinc-900 hover:border-zinc-600`}
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            Cereți ofertă
          </a>
        </GalleryCard>
      </li>
      <li>
        <GalleryCard {...metalPlate} />
      </li>
      {/* 6th cell: completes the last row of the 2- and 3-column grids. */}
      <li>
        <IdeaCard
          text="Trimiteți-ne o poză sau fișierul de design."
          whatsappMessage={product.whatsappMessage}
          className="h-full"
        />
      </li>
    </ul>
  )
}

function GalleryCard({
  photo,
  title,
  description,
  meta,
  children,
}: {
  photo: Photo
  title: string
  description: string
  meta: string
  children?: React.ReactNode
}) {
  return (
    <article className="flex h-full flex-col">
      {/* The studio photos have a pure white background: multiplied, it takes
          the frame's colour and only the plaque stays. */}
      <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#e9e6e1]">
        <ResponsiveImage
          name={photo.image}
          alt={photo.alt}
          sizes="(min-width: 1280px) 390px, (min-width: 1024px) 31vw, 50vw"
          style={photo.position ? { objectPosition: photo.position } : undefined}
          className={`h-full w-full ${photo.whole ? 'object-contain' : 'object-cover'} ${
            photo.onWhite ? 'mix-blend-multiply forced-colors:mix-blend-normal' : ''
          }`}
        />
      </div>
      <h3 className="mt-3 font-semibold leading-snug text-zinc-900 sm:mt-4 sm:text-lg">{title}</h3>
      <p className="mt-1 text-[13px] leading-snug text-zinc-600 sm:text-sm">{meta}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">{description}</p>
      {children && <div className="mt-auto pt-3.5">{children}</div>}
    </article>
  )
}
