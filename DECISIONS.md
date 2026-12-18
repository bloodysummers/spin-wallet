# DECISIONS — Spin Wallet

Documento de decisiones de diseño del challenge. Explica por qué el proyecto
está estructurado así, dónde vive cada responsabilidad, qué casos límite se
consideraron y qué haría distinto con más tiempo.

---

## 1. Stack

| Pieza          | Elección                                                        | Por qué                                                                                                                       |
| -------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Framework      | **Next.js 16 (App Router) + React 19**                          | Es el stack de Spin. App Router habilita RSC, Server Actions y streaming; Pages Router habría dejado esas capacidades fuera.  |
| Lenguaje       | **TypeScript** (sin `any`)                                      | El challenge pide "TypeScript con intención": modelos de dominio, contratos explícitos y uniones discriminadas.               |
| Validación     | **Zod**                                                         | Los mismos schemas validan en cliente y en servidor; los tipos se infieren del schema (`z.infer`), una sola fuente de verdad. |
| Forms          | **TanStack Form**                                               | Integración nativa con Zod (`validators.onChange: Schema`), headless y con el mismo modelo mental que TanStack Query.         |
| Server state   | **TanStack Query**                                              | Cache, loading/error, refetch e invalidación para los datos que se consultan desde el cliente.                                |
| Datos back-end | **Servicios en memoria** (`db.ts` + `services/*`)               | El challenge pide datos mockeados. Sin DB ni Docker: `npm install && npm run dev`.                                            |
| Estilos        | **Tailwind CSS**                                                | El scaffold lo incluía; se mantuvo por consistencia con el código y con los componentes propios.                              |
| Tests          | **Vitest + Testing Library** (unitarias) y **Playwright** (E2E) | Vitest corre la lógica crítica en segundos; Playwright valida los flujos completos en un navegador real.                      |

Decisiones descartadas a propósito: **sin Zustand/Redux** (no hay estado global
que lo justifique), **sin Postgres/Mongo** (el objetivo es arquitectura de
frontend, no infraestructura).

---

## 2. Estructura del proyecto

```
app/
  layout.tsx                  → shell raíz (fuente, metadata, lang)
  login/
    layout.tsx                → layout visual de la pantalla de acceso
    page.tsx                  → RSC + Suspense del form
    login-form.tsx            → RCC: TanStack Form + loginAction
    actions.ts                → loginAction / logoutAction (Server Actions)
  (home)/                     → área autenticada (route group)
    layout.tsx                → ReactQueryClientProvider + Header (RSC → RCC)
    page.tsx                  → RSC: saldo, movimientos y sesión → props
    balance.tsx, movements.tsx, header.tsx, new-transaction-button.tsx
    loading.tsx, error.tsx    → estados de carga / error del segmento
    transaction/
      page.tsx                → RSC: prefetch de balance/contacts + HydrationBoundary
      wizard.tsx              → RCC: orquestador; el paso vive en la URL
      contact-step.tsx, new-contact-step.tsx, amount-step.tsx,
      summary-step.tsx, confirmation-step.tsx
      actions.ts              → createContactAction / executeTransactionAction
  api/
    wallet/balance, wallet/movements, wallet/movements/[id]
    contacts, contacts/[id]   → GET delgados sobre services
src/
  domain/                     → schemas Zod + tipos + AppError + ActionResponse
  lib/
    db.ts                     → singleton en memoria (datos + resetDB)
    seed.ts                   → datos iniciales tipados
    latency.ts                → simulateLatency / responseDelay / randomOutcome
    withTimeout.ts            → corte de espera del cliente
    services/{auth,wallet,transactions,contacts}.ts → lógica de negocio
  hooks/                      → useBalance, useContacts, useOperationStatus
  state/wizard.ts             → union `Step`
  components/                 → Button, Input, FormField, Avatar, Skeleton, Provider
proxy.ts                      → guard de sesión (Next 16 renombró middleware → proxy)
tests/                        → 12 archivos Vitest
```

La **frontera de capas** es unidireccional:

```
RCC ──► React Query ──► API Routes ──► services ──► db
RCC ──► Server Actions ──────────────► services ──► db
RSC ─────────────────────────────────► services ──► db
```

`db.ts` es privado de la capa de servicios: nadie fuera de `services/*` debería
leer o mutar `db.*`. `services/*` no tiene `'use server'`; es TypeScript normal
reusable por Server Actions, RSC, API Routes y Vitest. Los `'use server'` solo
están en `actions.ts`.

---

## 3. RSC vs RCC

| Pantalla              | Patrón                                                           | Motivo                                                                                                              |
| --------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Login**             | RSC (`page.tsx`) + RCC (`login-form.tsx`)                        | La página es estática; el form necesita estado, validación en vivo y submit. El submit va por **Server Action**.    |
| **Home**              | RSC (`page.tsx`) llama services y pasa props; `Movements` es RCC | Primer render con datos reales (sin spinner inicial), y el cliente conserva refetch e invalidación con React Query. |
| **Layout de home**    | RSC (`DynamicHeader`) + RCC (`Header`)                           | La sesión se lee en servidor; el menú desplegable y el logout son interactivos.                                     |
| **Nueva transacción** | RSC solo para prefetch; todo el wizard es RCC                    | Es un flujo interactivo multi-paso; el servidor solo adelanta los datos que necesitan los pasos.                    |
| **Confirmación**      | Step RCC + **Server Action**                                     | La mutación es un submit de formulario; el resultado es una unión discriminada que el componente renderiza.         |

**`connection()` + `<Suspense>` en los segmentos dinámicos.**
El proyecto corre con `cacheComponents: true` (Next 16). Los services mockeados
usan `Math.random()` y latencia, valores inestables en prerender. `await connection()`
dentro del componente async marca el segmento como dinámico (se renderiza por
request) y el `<Suspense>` con skeleton da streaming. Aplica a `(home)/page`,
`(home)/layout` y `transaction/page`.

---

## 4. Server state: React Query solo en cliente

React Query **no se usa en RSC**. Un solo patrón de hidratación para ambas
pantallas: el RSC corre los queries en un `QueryClient` efímero y los pasa al
cliente con `dehydrate` + `HydrationBoundary`.

1. **Home.** `page.tsx` corre `fetchQuery` de `balance` y `movements` en el
   `QueryClient`, hidrata, y `Movements` (`useQuery(['movements'])`) recibe la
   cache ya caliente. El `balance` se toma del `fetchQuery` para renderizar la
   tarjeta server-side.
2. **Transacción.** `transaction/page.tsx` prefetchea `balance` y `contacts`
   en el `QueryClient` y los deshidrata. `AmountStep` (`useBalance`) y
   `ContactStep` (`useContacts`) reciben la cache ya caliente: sin cascada de
   fetch al montar el wizard.

El patrón **`initialData` desde props se descartó**: hidratar la cache mantiene
un solo mecanismo (la cache) para todas las pantallas, `useQuery` conserva el
control de stale/refetch/invalidación, y los componentes no necesitan props de
datos. `staleTime` se mantiene en la caché compartida.

Detalles:

- `ReactQueryClientProvider` crea un cliente por render en servidor y uno
  singleton por pestaña en navegador (evita compartir cache entre requests).
- Tras un `success` en confirmación se invalidan `['balance']` y `['movements']`;
  tras crear un contacto, `['contacts']`.
- El callback `onError` de `useMutation` no se usa para navegación: los errores
  de negocio viajan como datos en `ActionResponse`, no como excepciones.
- **Por qué no Zustand:** el único estado transversal es la sesión (cookie) y el
  resto es local al wizard o estado de servidor. Una librería extra no aportaría
  nada.

---

## 5. Estado del wizard: la URL es la fuente de verdad

`step`, `contact`, `amount` y `operation` viajan en search params. El wizard no
tiene reducer ni Context: deriva el paso actual con `useSearchParams` y navega
con `router.push('?...')`.

- Sobrevive a un refresh, al botón "atrás" del navegador y a remounts
  (incluidos los producidos por `<Activity>` de Next 16, ver §9).
- Elimina una capa de sincronización que un `useReducer` habría requerido.
- `operationId` se genera en el paso de **resumen**, al pulsar "Confirmar", y
  viaja en la URL hasta el paso de confirmación. Es la clave de idempotencia y
  el id del movimiento en el servidor.

---

## 6. API Routes vs Server Actions

Regla: **GET → API Routes; mutaciones → Server Actions.**

- **API Routes** (`balance`, `movements`, `movements/[id]`, `contacts`,
  `contacts/[id]`): handlers GET delgados que hacen `return NextResponse.json(...)`
  con el resultado del service. No manejan errores de negocio: el patrón
  acordado es que la obtención de datos que no falla explícitamente no los
  necesita (si el service throwea, es un error de programación que se ve en el
  servidor).
- **Server Actions** (`loginAction`, `logoutAction`, `createContactAction`,
  `executeTransactionAction`): validan con Zod, llaman al service y devuelven
  una `ActionResponse<T, TForm>` (unión discriminada `ok: true | false`).
  Ninguna lanza excepciones al cliente: `AppError` → `{ ok:false, error }`,
  `ZodError` → `{ ok:false, error, fieldErrors }`, desconocido → `UNKNOWN`.
- **¿Por qué no un POST API route para la transacción?** Lo intenté y lo
  descarté: una Server Action no es cancelable, pero la operación tampoco debe
  serlo (ver §9, timeout). El "corte de espera" se hace en cliente con
  `withTimeout(Promise.race)` sin abortar nada; el flujo queda más limpio con
  Action para mutar y API route solo para GET.

---

## 7. Reglas de negocio y separación UI / lógica

- **Dominio (`src/domain/`)**: schemas Zod y tipos. Los schemas de formulario
  viven junto al modelo (`LoginSchema`, `ContactFormSchema`, `AmountFormSchema`,
  `TransactionInputSchema`); un schema es un contrato compartido entre cliente y
  servidor.
- **Servicios (`src/lib/services/`)**: las reglas de negocio del challenge
  están en `validateTransaction`: monto > 0 (`INVALID_AMOUNT`), monto ≤ saldo
  (`INSUFFICIENT_FUNDS`), destinatario existente en contactos
  (`MISSING_RECIPIENT`). Throwean `AppError` con un `code` tipado
  (`ErrorCodes`). Se ejecutan siempre en el servidor, aunque la UI también
  anticipe las reglas.
- **Server Actions**: parsean de nuevo con Zod en la frontera del servidor
  (nunca se confía en el cliente), invocan el service y mapean errores.
- **UI**: componentes y hooks. `amount-step` valida el monto contra el saldo
  para dar feedback inmediato; `transaction` revalida en back. Es defensa en
  profundidad, no duplicación accidental.
- **`AppError` + `ActionResponse`**: `AppError` para el servidor (transporte
  interno) y `ActionResponse` para la frontera (lo que cruza al cliente).
- **Formato de teléfono**: los servicios guardan un string numérico de 10
  dígitos; la máscara vive en el input y `formatPhone` solo se usa al mostrar.
  El modelo no almacena presentación.

---

## 8. Backend mockeado

- `db.ts` es un singleton en `globalThis` (sobrevive al hot reload en dev) con
  `session`, `user`, `balance`, `contacts`, `movements`, `receipts`. `resetDB()`
  restaura el seed para los tests (mutando in-place: ver §9).
- `seed.ts`: usuario Ana García, saldo `$8,500`, 5 contactos, 12 movimientos
  fechados nov/dic 2025.
- `latency.ts`: `simulateLatency(600–1500ms)` en cada lectura; `responseDelay()`
  con un 10% de respuestas lentas (3.5–4.5 s) para provocar el timeout del
  cliente; `randomOutcome()` ponderado: `success` 40%, `network_error` 20%,
  `insufficient_funds` 10%, `unknown_error` 30%.
- **Sesión**: cookie `spin_session` httpOnly con el `userId`. `proxy.ts`
  protege todas las rutas de la app, redirige a `/login?callbackUrl=...`
  si no hay cookie y saca de `/login` a quien ya está autenticado.

---

## 9. Manejo de errores y casos límite

### Validación en cliente

- **Login**: `LoginSchema` acepta email válido o teléfono con 10+ dígitos,
  y muestra "Campo requerido". El error del servidor (`INVALID_CREDENTIALS`) se
  pinta en el `errorMap.onSubmit` del form.
- **Monto**: el input solo admite dígitos, un punto decimal y dos decimales
  (sanitizando cada cambio). El schema exige positivo y ≤ saldo.
- **Nuevo contacto**: `name`, `email` y `phone` obligatorios; `superRefine`
  reporta **un solo mensaje por campo** ("Campo requerido" o "Email inválido" /
  "Debe ser 10 dígitos"), evitando el doble error de `min(1) + refine`. El
  teléfono se captura con máscara (solo dígitos, `maxLength=10`).
- **Estados de carga**: skeletons en Home, búsqueda de contactos, resumen y
  confirmación; `Button` con `loading` en submits; `busy` mientras se valida.

### Estados de pantalla (Home)

`loading.tsx` y `<Suspense>` con skeleton; `error.tsx` de segmento con
"Reintentar"; la lista tiene `isPending` (skeleton), `isError` (mensaje +
reintentar), lista vacía ("Aún no tienes movimientos") y botón Refrescar.

### Confirmación de transacción — cinco escenarios

`TransactionResult` es una unión discriminada:

```ts
| { outcome: 'success'; receipt: Receipt }
| { outcome: 'network_error'; retryable: true }
| { outcome: 'insufficient_funds' }
| { outcome: 'unknown_error' }
| { outcome: 'invalid_contact' }
```

`confirmation-step.tsx` renderiza un bloque por `outcome`:

- **success** → comprobante (monto, destinatario, folio, fecha, saldo restante)
  e invalidación de `balance`/`movements`.
- **network_error** → mensaje "el saldo no fue modificado" + **Reintentar**.
- **insufficient_funds** → error descriptivo + volver al resumen.
- **unknown_error** → fallback genérico + **Reintentar** / volver al resumen.
- **timeout** → no es un `outcome` del backend; se describe abajo.

### Timeout: semántica de pagos

El escenario de timeout se modela como **timeout del cliente**, no del
servidor, que es el caso con ambigüedad real:

1. `executeTransactionAction` se invoca envuelto en `withTimeout(action, 3000)`.
   A los 3 s el cliente deja de esperar lanzando `AppError('TIMEOUT')` mediante
   `Promise.race`. **La operación no se cancela**: sigue ejecutándose en el
   servidor y puede haber debitado.
2. El servidor, al recibir la request, crea el movimiento con estado `pending`
   (id = `operationId`); al terminar lo pasa a `completed` o `failed`.
3. Si el cliente cortó, el paso de confirmación entra en estado "en proceso" y
   consulta `GET /api/wallet/movements/[id]` con **backoff exponencial
   (1 s → 2 s → 4 s …) y deadline de 10 s** (`useOperationStatus`):
   `completed` → comprobante; `failed` → "no se completó"; `long` → "está
   tomando más de lo esperado"; sigue `pending`/`not_found` → "en proceso, no
   repitas la operación".
4. **No hay botón de Reintentar en timeout**: reintentar una operación que
   pudo haberse aplicado es un riesgo de doble cargo. El retry solo existe para
   `network_error` y `unknown_error`.

### Idempotencia

- Existe una comprobación en el servidor por `operationId`: si ya hay un
  movimiento con ese id `completed`, devuelve el comprobante; si está en curso o
  falló, lanza `UNKNOWN`.
- **Cada retry genera un `operationId` nuevo**: el intento anterior con
  `network_error` no dejó movimiento en la DB, así que reintentar es una
  operación nueva. Reutilizar el id (bug detectado) hacía que el polling leyera
  el primer movimiento con ese id —de un intento viejo `failed`— y mostraba
  "falló" aunque el segundo intento hubiera debitado.
- Un `useRef` por instancia en `confirmation-step.tsx` (`startedFor`) evita que
  `useEffect` dispare dos veces la mutación en StrictMode (el doble efecto reusa
  la misma instancia y el ref persiste). Un `Set` a nivel de módulo cumplía lo
  mismo pero además bloqueaba el remount con el mismo `operationId` (atrás/adelante
  del navegador), dejando la pantalla en un callejón sin salida —sin polling, sin
  botones, "No se pudo completar la operación."— y acumulaba ids sin tope; el
  remount ahora reenvía la operación y la idempotencia del servidor decide.

### Otros casos límite considerados

- **Caché entre usuarios (logout)**: `queryClient.clear()` antes de
  `logoutAction()` para que la siguiente sesión no vea datos cacheados de la
  anterior. `form.reset()` al volver del login para no dejar el identificador
  del usuario previo.
- **`<Activity>` de Next 16 (cacheComponents)**: una ruta oculta no se desmonta
  (se conserva su estado de UI). El wizard debe su supervivencia a que el paso
  vive en la URL, no en `useState`; los formularios se resetean explícitamente.
- **Movimientos `failed`**: se quedan en la DB como rastro del ciclo de vida que
  consume el polling, pero **no son entradas del historial**: `getMovements`
  filtra `failed`. Los `pending` se muestran con etiqueta ámbar "En proceso" en
  lugar del monto.
- **Recipient inexistente**: `validateTransaction` exige que el `contactId`
  exista en contactos; el resumen deshabilita Confirmar si el contacto no cargó.
- **Monto no numérico / decimales**: sanitizado en input + `transform` a number
  en el schema; `AmountFormSchema` usa `z.input` (string) y el validador server
  recibe string y lo convierte.
- **Doble submit / remount**: guard `useRef` por instancia (`startedFor`) contra
  el doble efecto de StrictMode + idempotencia por `operationId` en servidor,
  que es la que realmente protege ante un remount.
- **Tests y `resetDB`**: la primera versión reasignaba `globalThis.__spinDB` a
  un objeto nuevo; los módulos que ya habían importado `db` seguían apuntando al
  viejo. Se corrigió mutando el objeto existente in-place.
- **`withTimeout` y promesas colgadas**: si la primera promesa gana, el timer
  del timeout quedaba pendiente y producía un `unhandled rejection`; se consume
  el rechazo de la rama de timeout con `.catch(() => {})`.

---

## 10. Testing

Estrategia: cubrir **lógica crítica**, no perseguir porcentaje de cobertura.

- **Vitest + Testing Library** (jsdom para componentes), `tests/setup.ts`.
- 12 archivos: schemas (`login`, `contact`, `transaction`), reglas de negocio
  (`validateTransaction`), outcomes de `executeTransaction` con `randomOutcome`
  mockeado, guard de idempotencia, `withTimeout`, `useOperationStatus` (polling
  con fake timers, backoff y deadline), wizard por URL, `LoginForm` (error del
  servidor, `callbackUrl`), `ConfirmationStep` (estados UI), `AmountStep`
  (validación contra saldo).
- La capa de servicios se testea **sin UI ni navegador**: `resetDB()` en
  `beforeEach` expone las reglas de negocio directamente.

**E2E (Playwright).** `playwright.config.ts` levanta su propio `next dev` en el
puerto 3100 (`reuseExistingServer: false`) para partir siempre de la DB en
seed; corre en serie (`workers: 1`) porque la DB mockeada es compartida.
`e2e/` cubre:

- `login.spec.ts`: redirección a `/login` sin sesión, validación de campo vacío,
  error del servidor con usuario inexistente, login exitoso y navegación al home.
- `home.spec.ts`: saludo, saldo, botón de nueva transacción, lista de
  movimientos y menú de usuario con "Cerrar sesión".
- `transaction.spec.ts`: flujo completo con contacto existente y flujo creando
  un contacto nuevo; verifica resumen, comprobante y que el movimiento aparezca
  en el home.

**Determinismo del outcome.** La confirmación es aleatoria (40% success, etc.) y
en un 10% la respuesta tarda más que el timeout del cliente. En vez de reintentar
hasta acertar, el servidor de E2E arranca con `MOCK_FORCE_OUTCOME=success`: en
`latency.ts`, si la variable tiene un outcome válido, `randomOutcome()` lo
devuelve y `responseDelay()` desactiva la respuesta lenta. Sin la variable el
comportamiento aleatorio es el normal. Los escenarios de fallo (network error,
fondos insuficientes, timeout) quedan cubiertos por los tests unitarios.

**Detalles de navegador que hubo que resolver:**

- El click en "Ingresar" antes de la hidratación se pierde (el HTML SSR ya está
  y no tiene handlers); el helper de login espera a que React haya adjuntado
  props al input (`__reactProps$`).
- Con `cacheComponents`, el home queda oculto en el DOM (`<Activity>`) al
  navegar al wizard y sus textos siguen contando para selectores globales: las
  aserciones del resumen se limitan a su `section`.
- El `route-announcer` de Next también tiene `role="alert"`; las aserciones de
  mensajes usan texto en vez de rol.

---

## 11. Qué haría diferente con más tiempo

- **E2E de los escenarios de error**: la suite cubre los happy paths con
  `MOCK_FORCE_OUTCOME=success`; faltan E2E de timeout (con `page.route`
  retrasando la respuesta), network error y reintento.
- **Proteger API routes**: hoy el guard está en `proxy.ts` para páginas; los
  handlers `/api/*` no re-verifican sesión. En una wallet real, cada service o
  route debería validar `getSession()` (defensa en profundidad).
- **Persistencia real detrás de la interfaz de services**: SQLite/Prisma o
  Postgres, manteniendo la misma API de servicios, para que el mock y la DB
  real sean intercambiables. Con eso, la idempotencia dejaría de ser una
  búsqueda en memoria.
- **Paginación/virtualización de movimientos** y cursor para el contexto de
  alto volumen (millones de usuarios).
- **Optimistic updates** en la lista tras una transacción exitosa.
- **Auditoría de accesibilidad**: focus trap y
  `aria-modal` en el menú, `aria-live` en estados de confirmación.
- **Contratos de respuesta tipados en los hooks**: hoy `useQuery` castea el JSON
  de `/api/*`; validaría la respuesta con Zod o generaría tipos desde un
  contrato.
- **Toast / error boundary global** para errores inesperados y sobre de
  reintento de mutaciones.
- **i18n y formato** centralizados (moneda y fechas ya pasan por
  `formatMoney`/`toLocaleDateString('es-MX')`, pero conviene unificar).

---

## 12. Limitaciones conocidas

- Auth mockeada: una cookie identifica al usuario; no hay JWT, hashing ni
  revocación.
- Los datos viven en memoria: se reinician al reiniciar el proceso.
- Los API routes GET no verifican sesión por sí mismos (lo hace `proxy.ts` en
  la navegación).
- La suite E2E cubre solo el camino de éxito (outcome forzado por env); el
  servidor de pruebas corre en `next dev` y la DB mockeada se comparte entre
  tests (por eso corre en serie).
