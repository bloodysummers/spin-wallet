# PLAN — Spin Wallet Web App

## Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **TanStack Query (React Query)** — server state en cliente
- **TanStack Form** (`@tanstack/react-form`) — forms tipados con Zod nativo
- **Server Actions** — mutaciones de form
- **API Routes** — API mockeada consumida por React Query
- **Vitest + Testing Library** — unit/integration tests
- **Playwright** — E2E
- **CSS Modules** — estilos (sin Tailwind)

## Estructura de Navegación: App Router

```
src/
  app/
    layout.tsx
    page.tsx                    → redirect a /login
    login/
      page.tsx                  (RSC wrapper)
      login-form.tsx            (RCC: form interactivo)
    home/
      page.tsx                  (RSC: fetch saldo + movimientos → props)
      movements-list.tsx        (RCC: react-query con initialData)
      new-transaction-button.tsx
    transaction/
      page.tsx                  (RCC: wizard multi-step)
      steps/
        amount.tsx
        contact.tsx
        summary.tsx
    confirmation/
      page.tsx                  (RCC: 5 escenarios de resultado)
    api/
      auth/login/route.ts
      wallet/balance/route.ts
      wallet/movements/route.ts
      wallet/transactions/route.ts
      contacts/route.ts
    middleware.ts               (guard de sesión mockeada)

  domain/
    User.ts
    Contact.ts
    Movement.ts
    Transaction.ts
    Receipt.ts
    TransactionResult.ts
    AppError.ts

  lib/
    db.ts                       (mock DB en memoria)
    latency.ts                  (simulateLatency)
    session.ts                  (cookie helpers)

  hooks/
    useTransactionWizard.ts
    useAuth.ts

  schemas/
    login.ts
    transaction.ts
    contact.ts

  components/
    StatefulPanel.tsx           (loading/empty/error/children slots)
    Skeleton.tsx
    ErrorState.tsx
    EmptyState.tsx

  tests/
    unit/
    e2e/
```

## RSC vs. RCC

| Pantalla     | RSC                                    | RCC                                            | Justificación                         |
| ------------ | -------------------------------------- | ---------------------------------------------- | ------------------------------------- |
| Login        | Wrapper + layout                       | Form + validación + submit (Server Action)     | Form es interactivo                   |
| Home         | Fetch saldo + movimientos, props a RCC | Lista con react-query, botón nueva transacción | Primer render SSR, refetch en cliente |
| Transacción  | —                                      | 100% RCC (wizard)                              | Interacción completa                  |
| Confirmación | Server Action                          | Render de 5 outcomes                           | Submit server, resultado en cliente   |

**Regla:** Interacción → RCC. Fetch + render → RSC.

## Capas de Datos

```
React Query (client) → API Routes (HTTP, latencia, format) → db.ts
Server Actions       ──────────────────────────────────────→ db.ts
RSC                  ──────────────────────────────────────→ db.ts
```

- **db.ts**: fuente de verdad. Módulo mutable en memoria (`globalThis` singleton).
- **API Routes**: fachada HTTP para React Query. Agrega latencia, valida session, formatea.
- **Server Actions**: acceso directo a db.ts. No HTTP.
- **RSC**: acceso directo a db.ts. No HTTP.
- **React Query**: solo en cliente. `initialData` hidrata desde props del RSC.

## Services (lógica de negocio, sin 'use server')

`src/lib/services/` — funciones planas. Consumidas por server actions, RSC, API routes y tests Vitest. `'use server'` solo en `app/*/actions.ts`.

```
src/lib/services/
  auth.ts
  wallet.ts
  transactions.ts
  contacts.ts
```

### `auth.ts`

```ts
login(identifier: string): Promise<void>   // valida identifier vs db.user.phone/email, setea db.session; si no, AppError('INVALID_CREDENTIALS')
logout(): Promise<void>                     // db.session = null
getSession(): Promise<Session | null>       // lee db.session
requireSession(): Promise<Session>          // AppError('SESSION_EXPIRED') si no hay
```

### `wallet.ts`

```ts
getBalance(): Promise<number>               // db.balance
getMovements(): Promise<Movement[]>         // db.movements ordenado desc por timestamp
addMovement(movement: Movement): Promise<void>
```

### `transactions.ts`

```ts
validateTransaction(input: TransactionInput): Promise<void>  // reglas: monto > 0, monto <= saldo, destinatario presente. AppError codes.
executeTransaction(input: TransactionInput): Promise<TransactionResult>  // aplica reglas + random outcome (success/network_error/insufficient_funds/timeout/unknown), muta db (balance, movements, receipts)
retryTransaction(input: TransactionInput): Promise<TransactionResult>    // re-ejecuta tras network_error
```

### `contacts.ts`

```ts
getFavorites(): Promise<Contact[]>          // db.contacts con isFavorite
addContact(contact: Contact): Promise<void>  // lo persiste y lo marca isFavorite
```

### Consumers

| Quién | Cómo |
|-------|------|
| Server actions (`app/*/actions.ts`) | `'use server'` → parse FormData, Zod, cookies, redirect, revalidate → **llaman services** |
| RSC (`app/home/page.tsx`, `app/transaction/page.tsx`) | `import` directo de services, sin 'use server' |
| API routes (consumidas por React Query) | `import` de services, agregan `simulateLatency()` + formato `{ ok, data }` |
| Vitest | `import` de services → tests unitarios de reglas y mutaciones |

**Regla: `'use server'` solo en `app/*/actions.ts`. Services = lógica, actions = web.**

## Mockeo de Datos

- `db.ts` con `globalThis` para hot-reload safety.
- `latency.ts`: `await simulateLatency()` → 600-1500ms random.
- `randomOutcome.ts` (en transacción confirm):
  - `success` (40%)
  - `network_error` (20%)
  - `insufficient_funds` (15%)
  - `timeout` (10%)
  - `unknown_error` (15%)
- Sesión: cookie `spin_session` con `userId`. Middleware verifica.
- Estado mutante: saldo baja en transacción exitosa. Movimientos se agregan. Contactos se persisten.

## Estado

| Capa                 | Herramienta                          |
| -------------------- | ------------------------------------ |
| Server state (async) | React Query (solo cliente)           |
| Wizard state (local) | `useReducer` en RCC                  |
| Form submissions     | Server Actions + `useActionState`    |
| Mutaciones (botón)   | `useMutation` en RCC → Server Action |
| Sesión               | Cookie + middleware                  |

**No Zustand.** No hay estado global que justifique una librería. El wizard es local, la sesión es cookie, los datos async son react-query.

## Reglas de Negocio

- **Client (TanStack Form + Zod)**: formato, monto > 0, contacto requerido. UX instantánea.
- **Server (Server Action)**: `monto <= saldo`, `destinatario existe`, `monto > 0`. Autoridad.
- **Shared Zod schemas**: un schema = un contrato. Server y client importan.

## Manejo de Errores

- **Server**: `AppError` class con `code` + `message`. Server Actions lo throwean. API routes retornan `{ ok: false, code, message }`.
- **Client**: `useActionState` captura throw → render de error. React Query `isError` → ErrorState component. `useMutation.onError` → toast.
- **Route-level**: `error.tsx` por segmento (Error Boundary).
- **Loading**: `loading.tsx` por segmento.
- **Suspense**: boundaries para componentes async.

## Confirmación — 5 Escenarios

```ts
type TransactionResult =
  | { outcome: 'success'; receipt: Receipt }
  | { outcome: 'network_error'; retryable: true }
  | { outcome: 'insufficient_funds' }
  | { outcome: 'timeout' }
  | { outcome: 'unknown_error' }
```

- Server Action ejecuta y retorna el discriminated union.
- RCC hace render por `switch (result.outcome)`.
- `network_error` → botón de retry (re-invoca Server Action).

## Testing

| Qué                                                | Herramienta                    |
| -------------------------------------------------- | ------------------------------ |
| Validaciones Zod                                   | Vitest unitario                |
| Hooks (useTransactionWizard, useAuth)              | Vitest + Testing Library       |
| Componentes críticos (confirmación, StatefulPanel) | Vitest + Testing Library       |
| E2E flujo completo                                 | Playwright                     |
| E2E: network error + retry                         | Playwright con route intercept |

## Orden de Implementación (3 días)

| Día       | Trabajo                                                                                                                       |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Día 1** | Scaffold, dominio, mock DB, API routes, middleware, login (form + Server Action + session), Home (RSC + React Query + states) |
| **Día 2** | Wizard de transacción (3 steps), Server Action de confirmación, confirmación con 5 outcomes, retry                            |
| **Día 3** | Testing (unit + E2E), README, DECISIONS.md, AI_USAGE.md, responsive, edge cases                                               |

## Entregables

1. Código fuente en Git
2. `README.md` — cómo correr, librerías, limitaciones
3. `DECISIONS.md` — decisiones de arquitectura
4. `AI_USAGE.md` — herramientas usadas, qué se aceptó/corregió, qué se decidió manualmente
5. Tests (unitarios + E2E)

## Criterios de Evaluación (lo que Spin busca)

- TypeScript con intención (tipos, modelos de dominio, sin `any`)
- Composición React (limpio, hooks, UI/lógica separada)
- Renderizados (SSR, CSR, Server Actions)
- API Routes (servicios mockeados)
- Reglas de negocio en el lugar correcto
- Pragmatismo (simple, extensible, sin sobre-ingenierizar)
