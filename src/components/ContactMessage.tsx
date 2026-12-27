import { TextField, useEarlyValues, useRequestValues } from '~/components/FormFields'
import { RequestActions } from '~/components/GiftRequest'
import { useMessageForm } from '~/components/MessageForm'
import { contactDraft, contactFields, contactMessage } from '~/utils/contact-request'

// What a quote needs, as the message itself: the four lines are written here
// and open in WhatsApp as one message. Nothing is required, since the message
// can be finished there too.
export function ContactMessage({ className = '' }: { className?: string }) {
  const [values, setValues] = useRequestValues(contactDraft)
  const form = useMessageForm({
    id: 'contact',
    message: contactMessage(values),
    ready: () => true,
    emailSubject: 'Cerere ofertă - LaserCraft',
    placement: 'contact-form',
  })
  useEarlyValues(form.ref, setValues)

  return (
    <form {...form.formProps} className={`relative ${className}`} aria-labelledby="mesaj-titlu">
      <div className="message-bubble relative rounded-2xl rounded-tr-sm bg-[#d9fdd3] p-4 text-zinc-900 sm:p-6">
        <p id="mesaj-titlu" className="font-semibold sm:text-lg">
          Bună ziua! Aș dori o ofertă.
        </p>
        <div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
          {contactFields.map((field) => (
            <TextField
              key={field.id}
              id={`contact-${field.id}`}
              field={field.id}
              label={field.label}
              placeholder={field.placeholder}
              maxLength={200}
              value={values[field.id]}
              onValue={(value) => setValues({ [field.id]: value })}
              className="flex flex-col justify-end"
            />
          ))}
        </div>
        <p className="mt-4 leading-snug">Vă rog să-mi spuneți prețul și termenul de execuție.</p>
      </div>
      <RequestActions form={form} />
    </form>
  )
}
