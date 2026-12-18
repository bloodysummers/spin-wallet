import { Contact } from '@/src/domain/Contact'
import { formatPhone } from '@/src/utils/contact'
import { StepProps } from './wizard'
import { Avatar } from '@/src/components/Avatar'
import { useContacts } from '@/src/hooks/useContacts'
import { Input } from '@/src/components/Input'
import { useMemo, useState } from 'react'
import { Button } from '@/src/components/Button'
import { Skeleton } from '@/src/components/Skeleton'

function ContactRow({
  contact,
  onSelect,
}: {
  contact: Contact
  onSelect: () => void
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full cursor-pointer items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50"
      >
        <Avatar name={contact.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-slate-900">{contact.name}</p>
          <p className="truncate text-xs text-slate-500">
            {contact.phone ? formatPhone(contact.phone) : (contact.email ?? '')}
          </p>
        </div>
        {contact.isFavorite && (
          <span className="text-amber-500" aria-label="Favorito">
            ★
          </span>
        )}
      </button>
    </li>
  )
}

function Section({
  title,
  contacts,
  onSelect,
}: {
  title: string
  contacts: Contact[]
  onSelect: (contact: Contact) => void
}) {
  if (contacts.length === 0) return null

  return (
    <div className="flex flex-col">
      <h3 className="px-6 py-2 text-xs font-bold uppercase tracking-widest text-slate-500">
        {title}
      </h3>
      <ul className="divide-y divide-gray-100 rounded-2xl bg-white shadow-lg">
        {contacts.map((c) => (
          <ContactRow key={c.id} contact={c} onSelect={() => onSelect(c)} />
        ))}
      </ul>
    </div>
  )
}

export default function ContactStep({ goToStep }: StepProps) {
  const [term, setTerm] = useState('')
  const { data: contacts = [], isPending, isError, refetch } = useContacts()

  const compare = (v1: string, v2?: string) =>
    (v2 || '').toLowerCase().includes(v1.toLowerCase())

  const filtered = useMemo(
    () =>
      contacts.filter(
        (c) =>
          compare(term, c.email) ||
          compare(term, c.phone) ||
          compare(term, c.name),
      ),
    [term, contacts],
  )

  const selectContact = (contact: Contact) =>
    goToStep('amount', { contact: contact.id })

  const handleSearch = (value: string) => setTerm(value)

  if (isPending) {
    return (
      <section className="flex flex-col gap-4">
        <Skeleton className="h-12 w-full" />
        <ul className="divide-y divide-gray-100 rounded-2xl bg-white shadow-lg">
          {Array.from({ length: 5 }, (_, i) => (
            <li key={i} className="flex items-center gap-4 px-6 py-4">
              <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="w-32" />
                <Skeleton className="w-24" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  if (isError) {
    return (
      <section className="rounded-2xl bg-white p-8 text-center shadow-lg">
        <p className="text-sm text-red-600">
          No se pudieron cargar tus contactos.
        </p>
        <button
          onClick={() => refetch()}
          className="mt-3 cursor-pointer rounded-lg bg-purple-800 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
        >
          Reintentar
        </button>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end gap-4 max-sm:flex-col max-sm:items-stretch">
        <div className="flex-1">
          <Input
            value={term}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              handleSearch(e.target.value)
            }
            label="Contacto"
            placeholder="Busca por nombre, teléfono o email"
          />
        </div>
        <div>
          <Button
            variant="primary"
            className="w-fit shrink-0 py-3 px-6"
            onClick={() => goToStep('new-contact')}
          >
            Nuevo contacto
          </Button>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
          <p className="text-sm text-slate-500">
            {contacts.length === 0
              ? 'Aún no tienes contactos. Crea el primero.'
              : 'Sin resultados para tu búsqueda.'}
          </p>
        </div>
      )}

      <Section
        title="Favoritos"
        contacts={filtered.filter((c) => c.isFavorite)}
        onSelect={selectContact}
      />
      <Section
        title="Otros contactos"
        contacts={filtered.filter((c) => !c.isFavorite)}
        onSelect={selectContact}
      />
    </section>
  )
}
