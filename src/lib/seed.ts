import { User } from '@/src/domain/User'
import { Contact } from '@/src/domain/Contact'
import { Movement } from '@/src/domain/Movement'
import { Receipt } from '@/src/domain/Receipt'
import { Session } from '@/src/domain/Auth'

export interface MockDB {
  session: Session | null
  user: User
  balance: number
  contacts: Contact[]
  movements: Movement[]
  receipts: Receipt[]
}

const seedUser: User = {
  id: 'user-1',
  name: 'Ana García',
  phone: '5551234567',
  email: 'ana.garcia@example.com',
}

const seedContacts: Contact[] = [
  {
    id: 'contact-1',
    name: 'Carlos Mendoza',
    phone: '5559876543',
    email: 'carlos.m@example.com',
    isFavorite: true,
  },
  {
    id: 'contact-2',
    name: 'Lucía Ramírez',
    phone: '5551112222',
    isFavorite: true,
  },
  {
    id: 'contact-3',
    name: 'Diego Fernández',
    phone: '5553334444',
    email: 'diego.f@example.com',
    isFavorite: true,
  },
  {
    id: 'contact-4',
    name: 'María López',
    phone: '5555556666',
    isFavorite: false,
  },
  {
    id: 'contact-5',
    name: 'Pablo Torres',
    email: 'pablo.t@example.com',
    isFavorite: false,
  },
]

const seedMovements: Movement[] = [
  {
    id: 'mov-1',
    type: 'income',
    amount: 12000,
    description: 'Pago de nómina',
    timestamp: '2025-12-10T14:00:00Z',
    status: 'completed',
  },
  {
    id: 'mov-2',
    type: 'expense',
    amount: 450,
    description: 'Groceries',
    contactId: 'contact-4',
    timestamp: '2025-12-11T10:30:00Z',
    status: 'completed',
  },
  {
    id: 'mov-3',
    type: 'expense',
    amount: 1200,
    description: 'Rent share',
    contactId: 'contact-1',
    timestamp: '2025-12-08T18:00:00Z',
    status: 'completed',
  },
  {
    id: 'mov-4',
    type: 'income',
    amount: 3200,
    description: 'Freelance payment',
    timestamp: '2025-12-07T09:15:00Z',
    status: 'completed',
  },
  {
    id: 'mov-5',
    type: 'expense',
    amount: 200,
    description: 'Cafe con Carlos',
    contactId: 'contact-1',
    timestamp: '2025-12-06T16:45:00Z',
    status: 'completed',
  },
  {
    id: 'mov-6',
    type: 'expense',
    amount: 800,
    description: 'Transporte mensual',
    timestamp: '2025-12-05T08:00:00Z',
    status: 'completed',
  },
  {
    id: 'mov-7',
    type: 'income',
    amount: 1500,
    description: 'Venta de artículo',
    timestamp: '2025-12-03T11:20:00Z',
    status: 'completed',
  },
  {
    id: 'mov-8',
    type: 'expense',
    amount: 350,
    description: 'Regalo para Lucía',
    contactId: 'contact-2',
    timestamp: '2025-12-02T13:00:00Z',
    status: 'completed',
  },
  {
    id: 'mov-9',
    type: 'expense',
    amount: 600,
    description: 'Suscripciones',
    timestamp: '2025-12-01T07:00:00Z',
    status: 'completed',
  },
  {
    id: 'mov-10',
    type: 'income',
    amount: 2000,
    description: 'Reembolso',
    timestamp: '2025-11-29T15:30:00Z',
    status: 'completed',
  },
  {
    id: 'mov-11',
    type: 'expense',
    amount: 1500,
    description: 'Cena con Diego',
    contactId: 'contact-3',
    timestamp: '2025-11-28T20:00:00Z',
    status: 'completed',
  },
  {
    id: 'mov-12',
    type: 'expense',
    amount: 950,
    description: 'Servicios',
    timestamp: '2025-11-27T10:00:00Z',
    status: 'completed',
  },
]

export const seedDB: MockDB = {
  session: null,
  user: seedUser,
  balance: 8500,
  contacts: seedContacts,
  movements: seedMovements,
  receipts: [],
}
