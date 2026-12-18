# Spin Wallet — Mini Wallet Web App

Challenge técnico de **Spin**: una web app en **Next.js + TypeScript** que simula
el flujo básico de una wallet financiera.

**Login → Home → Nueva Transacción → Confirmación / Comprobante**

Los datos son mockeados (no hay backend real ni DB externa). El foco está en
arquitectura, tipado, manejo de estado, reglas de negocio y manejo de errores.

---

## Requisitos

- **Node.js ≥ 20.9** (Next.js 16 lo exige; desarrollado y probado con v24.22.2)
- **npm** (incluido con Node)

## Instalación y ejecución

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

### Credenciales mock

No hay registro: el login acepta únicamente al usuario del seed.

| Método   | Valor                    |
| -------- | ------------------------ |
| Email    | `ana.garcia@example.com` |
| Teléfono | `5551234567`             |

Cualquier otro identificador devuelve "Usuario no encontrado". La sesión se
persiste en la cookie httpOnly `spin_session`; `proxy.ts` redirige a `/login`
si no existe y saca de `/login` si ya hay sesión.

---

## Scripts

| Comando            | Qué hace                                                       |
| ------------------ | -------------------------------------------------------------- |
| `npm run dev`      | Servidor de desarrollo en `http://localhost:3000`              |
| `npm run build`    | Build de producción                                            |
| `npm run start`    | Sirve el build de producción                                   |
| `npm run lint`     | ESLint (incluye reglas de Prettier)                            |
| `npm run format`   | Formatea con Prettier (`format:check` para solo verificar)     |
| `npm test`         | Tests unitarios y de componentes con Vitest                    |
| `npm run test:e2e` | Tests E2E con Playwright (levanta su propio servidor en :3100) |

### Tests

- **Unitarios / componentes**: `npm test` — 12 archivos, 58 tests (Vitest +
  Testing Library). Cubren schemas Zod, reglas de negocio, outcomes de
  transacción, `withTimeout`, polling con backoff, wizard por URL, login,
  confirmación y paso de monto.
- **E2E**: `npm run test:e2e` — 8 tests con Playwright/Chromium. Si es el primer
  uso de Playwright en la máquina, instalar el navegador una vez:

  ```bash
  npx playwright install chromium
  ```

  Los specs (`e2e/`) cubren login, visualización del home y el flujo de
  transacción en sus dos variantes (contacto existente y contacto nuevo). La
  configuración arranca un `next dev` propio en el puerto 3100 con la DB en
  seed y corre en serie (`workers: 1`).

### Simular los escenarios de confirmación

En uso normal, la confirmación de la transacción responde de forma aleatoria:
`success` 40%, `network_error` 20%, `insufficient_funds` 10%, `unknown_error`
30%; además, en ~10% de los casos la respuesta tarda 3.5–4.5 s (más que el
timeout de 3 s del cliente, lo que dispara el estado "en proceso" y el
polling).

Para probar un escenario concreto o hacer determinista una demo, se puede
forzar el outcome con la variable de entorno `MOCK_FORCE_OUTCOME`
(`success | network_error | insufficient_funds | unknown_error`). Si está
definida, también se desactiva la respuesta lenta aleatoria.

```bash
# bash
MOCK_FORCE_OUTCOME=success npm run dev

# PowerShell
$env:MOCK_FORCE_OUTCOME="success"; npm run dev
```

Sin la variable, el comportamiento es el aleatorio normal. Los E2E la usan con
`success`.

---

## Librerías usadas

### Dependencias

| Librería                | Versión | Para qué                                                                                           |
| ----------------------- | ------- | -------------------------------------------------------------------------------------------------- |
| `next`                  | 16.5.1  | Framework: App Router, RSC, Server Actions, API Routes, `proxy.ts` (guard de sesión).              |
| `react` / `react-dom`   | 19.3.1  | UI.                                                                                                |
| `typescript`            | 5       | Lenguaje (modo estricto, sin `any`).                                                               |
| `@tanstack/react-query` | 5       | Server state en cliente: cache, refetch, invalidación. Se hidrata desde RSC (`HydrationBoundary`). |
| `@tanstack/react-form`  | 1       | Formularios headless con validación Zod nativa (`LoginForm`, pasos del wizard).                    |
| `zod`                   | 4       | Schemas de validación y tipos inferidos; compartidos entre cliente y servidor.                     |
| `clsx`                  | 2       | Composición condicional de clases.                                                                 |
| `uuid`                  | 14      | Generación del `operationId` (clave de idempotencia de la transacción).                            |
| `tailwindcss`           | 4       | Estilos utilitarios.                                                                               |

### Desarrollo / testing

| Librería                              | Para qué                               |
| ------------------------------------- | -------------------------------------- |
| `vitest`                              | Runner de tests unitarios.             |
| `@testing-library/react` + `jest-dom` | Render y aserciones de componentes.    |
| `jsdom`                               | Entorno DOM para tests de componentes. |
| `@playwright/test`                    | Tests E2E en navegador real.           |
| `eslint` + `eslint-config-next`       | Linting.                               |
| `prettier` + plugins de ESLint        | Formato de código.                     |
| `@tanstack/react-query-devtools`      | Devtools de React Query (desarrollo).  |

**Decisiones que no se tomaron** (y por qué): sin librería de state management
(Zustand/Redux) porque no hay estado global que lo justifique; sin base de datos
real (Postgres/Mongo/Docker) porque el challenge pide datos mockeados y el foco
es la arquitectura del frontend; sin `react-hook-form` (se usó TanStack Form,
mismo ecosistema que Query y con Zod integrado).

---

## Estructura

```
app/
  login/                  → pantalla de acceso (RSC + form cliente + loginAction)
  (home)/                 → área autenticada (layout con Header + React Query)
    page.tsx              → Home (RSC: saldo, movimientos, sesión)
    transaction/          → wizard multi-paso (la URL es la fuente de verdad)
  api/                    → GET mockeados (balance, movements, contacts)
src/
  domain/                 → schemas Zod, tipos y errores (AppError, TransactionResult)
  lib/
    db.ts, seed.ts        → DB mockeada en memoria
    latency.ts            → latencias simuladas y outcome aleatorio
    services/             → reglas de negocio y acceso a datos
    withTimeout.ts        → corte de espera del cliente
  hooks/                  → useBalance, useContacts, useOperationStatus
  components/             → Button, Input, FormField, Avatar, Skeleton, provider
proxy.ts                  → guard de sesión (equivalente a middleware en Next 16)
tests/                    → Vitest (unitarios + componentes)
e2e/                      → Playwright
```

Más detalle del porqué de cada decisión en [`DECISIONS.md`](./DECISIONS.md).
El registro de uso de IA está en [`AI_USAGE.md`](./AI_USAGE.md). `PLAN.md`
es el plan inicial de arquitectura (borrador previo a la implementación; puede
diferir en detalles del resultado final).

---

## Reglas de negocio y manejo de errores (resumen)

- **Validación en cliente** (Zod + TanStack Form) para feedback inmediato y
  **revalidación en servidor** en cada Server Action; la UI nunca es la
  autoridad.
- Reglas en `src/lib/services/transactions.ts`: monto > 0 (`INVALID_AMOUNT`),
  monto ≤ saldo (`INSUFFICIENT_FUNDS`), destinatario existente
  (`MISSING_RECIPIENT`).
- **Confirmación**: el servidor responde una unión discriminada
  (`success` con comprobante, `network_error` reintentable,
  `insufficient_funds`, `unknown_error`). La UI renderiza cada caso.
- **Timeout**: si la Server Action tarda > 3 s, el cliente deja de esperar
  (`withTimeout`), muestra "transacción en proceso" y consulta el estado con
  `GET /api/wallet/movements/[id]` (backoff exponencial, deadline 10 s). No se
  reintenta un timeout para evitar doble cargo; el retry solo aplica a error de
  red / error desconocido.
- **Idempotencia**: cada intento lleva un `operationId` (UUID) generado en el
  cliente; el servidor lo valida para no duplicar operaciones.
- **Estados**: loading (skeletons), error (con reintento), vacío, y tag ámbar
  "En proceso" para movimientos pendientes en el home.

---

## Limitaciones conocidas

- **Auth mockeada**: no hay seguridad real. La cookie httpOnly guarda el id
  del usuario, pero el estado de sesión del mock es global al servidor y no
  hay hashing, JWT ni revocación.
- **Datos en memoria**: `src/lib/db.ts` es un singleton en memoria; al
  reiniciar el proceso todo vuelve al seed.
- **API routes sin verificación de sesión propia**: el guard de sesión está en
  `proxy.ts` para páginas; los handlers `/api/*` no revalidan la cookie por sí
  mismos (en producción cada service/route debería validar sesión).
- **Aleatoriedad de la confirmación**: en uso normal el outcome es aleatorio;
  los E2E lo fuerzan a `success` con `MOCK_FORCE_OUTCOME`, por lo que los
  caminos de error están cubiertos por tests unitarios y no por E2E.
- **Movimientos sin paginar**: la lista devuelve todos los movimientos y el
  seed contiene 12; no hay paginación ni virtualización.
- **Juego de datos único**: un solo usuario, 5 contactos y 12 movimientos.
- **E2E en `next dev`**: la suite corre contra el servidor de desarrollo en el
  puerto 3100, en serie (`workers: 1`) porque la DB mockeada se comparte entre
  tests; los artefactos (`test-results/`, `playwright-report/`) están
  gitignored.
- **Accesibilidad / i18n**: el layout raíz sigue con `lang="en"` y el menú de
  usuario no tiene focus trap; no hay soporte de idioma ni de moneda
  configurable (formato es-MX).

---

## Tiempo invertido

El challenge se entregó dentro del plazo de 3 días calendario y tomó
**prácticamente 3 jornadas completas de trabajo**. No se llevó un registro
exacto de horas; el desglose aproximado por día es:

| Día       | Trabajo                                                                                                                                                                                                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Día 1** | **Planeación y toma de decisiones** (la mayor parte del día): análisis del challenge, arquitectura (RSC vs RCC, React Query, Server Actions vs API Routes, mock de datos, testing), modelos de dominio, `PLAN.md`. Implementación: DB mockeada en memoria, seed, login y parte de los services. |
| **Día 2** | Home (RSC + UI tipo wallet, header, saldo, lista de movimientos, estados), parte del flujo de transacciones (wizard), Server Actions, API Routes y ajustes de UI.                                                                                                                               |
| **Día 3** | Correcciones centradas en el flujo de transacciones (timeout, idempotencia, `operationId`, validaciones de contacto), pruebas unitarias (Vitest) y E2E (Playwright), documentación.                                                                                                             |

El detalle de las decisiones de diseño, los edge cases considerados y qué haría
diferente con más tiempo está en [`DECISIONS.md`](./DECISIONS.md). El uso de
herramientas de IA está documentado en [`AI_USAGE.md`](./AI_USAGE.md).
