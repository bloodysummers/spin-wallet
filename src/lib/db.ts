import { MockDB, seedDB } from './seed'

const g = globalThis as unknown as { __spinDB: MockDB | undefined }

export const db: MockDB =
  g.__spinDB ??
  (g.__spinDB = {
    session: null,
    user: seedDB.user,
    balance: seedDB.balance,
    contacts: [...seedDB.contacts],
    movements: [...seedDB.movements],
    receipts: [...seedDB.receipts],
  })

export function resetDB(): void {
  db.session = null
  db.user = seedDB.user
  db.balance = seedDB.balance
  db.contacts = [...seedDB.contacts]
  db.movements = [...seedDB.movements]
  db.receipts = [...seedDB.receipts]
}
