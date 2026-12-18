# AI_USAGE — Spin Wallet

## Herramienta

**Hermes Agent** (agente de IA con modelo LLM local). No se usaron GitHub Copilot, ChatGPT ni Claude.

## Para qué y cómo se usó

- **Plan de arquitectura (`PLAN.md`)**: borrador y contraste de opciones (RSC vs RCC, React Query, Server Actions vs API Routes, mock vs DB). Las decisiones finales se discutieron y eligieron antes de escribir el documento.
- **Modelos de dominio y datos mock**: redacción de `src/domain/*` (Zod) y `src/lib/seed.ts` a partir de los tipos acordados.
- **Implementación de código**: services, API routes, Server Actions, wizard de transacción, UI del home, form de login — siempre a pedido del candidato, en archivos acotados y con verificación (`tsc --noEmit`, `next build`, `vitest run`).
- **Correcciones y depuración**: diagnósticos y arreglos a partir de bugs reportados por el candidato (validación de contacto, timeout sin cancelación, `operationId` duplicado en retry, `resetDB`, etc.). La IA también detectó y corrigió errores propios durante el proceso (p. ej. `mutation.isFailure` inexistente en TanStack v5, `ActionResponse` mal tipado).
- **Documentación (`README.md`, `DECISIONS.md`)**: redacción de borradores por la IA a partir de las decisiones y del desglose de tiempo aportado por el candidato; el candidato revisa y ajusta.
- **Testing**: redacción de tests unitarios de lógica crítica (schemas, outcomes, `withTimeout`, polling, wizard, confirmation-step) según el criterio del candidato de cubrir lógica compleja y no porcentaje de cobertura.
- **E2E (Playwright)**: configuración (`playwright.config.ts`) y specs de login, home y flujo de transacción (contacto existente y contacto nuevo). Para hacer determinista el outcome aleatorio de la confirmación se agregó un seam por variable de entorno (`MOCK_FORCE_OUTCOME`) en `src/lib/latency.ts`.

## Qué se aceptó y qué se corrigió o rechazó

- **Aceptado directamente**: estructura del plan, modelos de dominio, seed data, patrones de UI y la mayoría de los tests.
- **Corregido o rechazado por el candidato**:
  - La IA propuso **react-hook-form**; el candidato la reemplazó por **TanStack Form**.
  - La IA movió la confirmación de transacción a un **POST API route** para poder abortar el fetch; el candidato lo rechazó (la operación no es cancelable, solo se deja de esperar) y se restauró la **Server Action** con `withTimeout`.
  - El candidato acotó el alcance de varias implementaciones: sin métodos de consumo en la capa mock, solo correcciones de UI + server actions + services en la revisión del wizard, y eliminó el reducer del wizard.
  - El candidato cambió la regla de contacto (email y teléfono obligatorios, validaciones visibles).

## Decisiones tomadas por el candidato (no la IA)

_Atribución de criterio: qué decidió el candidato y en qué puntos la IA propuso otra cosa. El detalle y la justificación de cada decisión está en `DECISIONS.md`._

### Arquitectura y stack

- **App Router (RSC + Server Actions)** como base, en vez de Pages Router.
- **React Query solo en el cliente** para el server state; **sin Zustand/Redux**.
- **Server Actions para mutaciones y submits; API Routes solo para GETs.** Rechazó reemplazar la Server Action de la transacción por un POST API route (la IA lo había hecho para poder abortar el fetch).
- **Mock en memoria** (`db.ts`), sin Postgres/Mongo ni Docker. Pidió que la IA solo armara los datos y el singleton; los métodos de consumo los escribiría él.
- **Capa de services separada de `db.ts`** (datos + singleton vs. lógica de negocio), donde db.ts sería el mock de la db y services el mock de los servicios de backend.
- **Tailwind CSS**, Vitest y Playwright (el plan inicial hablaba de CSS Modules; se mantuvo Tailwind por consistencia con el scaffold y el código propio).

### Estado y wizard

- **La URL como fuente de verdad del wizard** (`step`, `contact`, `amount`, `operation` en search params) y **eliminó el reducer** que desarrolló inicialmente; definió el uso de `connection()` + prefetch con `HydrationBoundary`.
- **`operationId` generado en el front** (al confirmar), viajando en la URL; **cada retry es una operación nueva** con un `operationId` nuevo.
- Guard anti doble ejecución en cliente + **idempotencia por `operationId` en el servidor**.

### Flujo de transacción y errores

- **El timeout es un cierre de conexión real del cliente**: el backend ya no devuelve un `outcome: 'timeout'`; el cliente deja de esperar a los 3 s (`withTimeout` con `Promise.race`) y la operación sigue ejecutándose en el servidor. Rechazó la semántica de cancelar con `AbortController`.
- **Timeout ≠ falla (estado desconocido), sin retry** para evitar doble cargo; el retry solo existe para `network_error` y `unknown_error`.
- **Movimiento `pending` creado al recibir la request** y resuelto al terminar (`completed`/`failed`); **polling** a `GET /api/wallet/movements/[id]` con backoff exponencial y deadline de 10 s mientras el cliente muestra "en proceso".
- Reportó el bug de retry con `operationId` reutilizado (la UI decía "falló" con saldo ya deducido) y definió la regla de idempotencia; también que los movimientos `failed` **no ensucien el historial** (se filtran en `getMovements`) y que los pendientes muestren el tag amarillo **"En proceso"**.
- **Auth mockeada con Server Action + cookie `spin_session` + `proxy.ts`** (el login es un submit de formulario, no un fetch a API Route).
- **Regla de contacto**: email y teléfono **obligatorios** con errores visibles por campo; el teléfono se guarda como string numérico de 10 dígitos, con máscara en el input y formato solo al mostrar.

### UI

- Dirección del Home: **estilo app de wallet** (tarjeta de saldo con CTA, avatar con menú para cerrar sesión, **lista de movimientos en vez de tabla**).
- Componentes reutilizables (`Button`, `Input`, `FormField`) que heredan las props nativas del elemento.

### Testing y proceso

- **Cobertura por lógica crítica, no por porcentaje**: schemas, reglas de negocio, outcomes, `withTimeout`, polling, wizard y componentes de estado.
- **Flujos E2E a cubrir**: login, visualización del home y flujo de transacción con sus dos variantes; exigió tener en cuenta que el último paso es aleatorio (el mecanismo concreto —`MOCK_FORCE_OUTCOME`— lo implementó la IA).
- **TanStack Form en lugar de react-hook-form** (la IA había propuesto react-hook-form).
- **Reglas de proceso**:Todo lo que la IA implementa queda registrado en `AI_USAGE.md`; en las revisiones, la IA solo corrige lo que el candidato indica.
