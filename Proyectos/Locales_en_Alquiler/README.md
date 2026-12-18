# Locales en Alquiler

Sistema web para administrar el alquiler de locales comerciales y propiedades: contratos, liquidación mensual, cobranzas y rendición de cuentas a los dueños.

Trabajo práctico de **Gestión de Desarrollos de Base Tecnológica** (FIUBA, 2.º cuatrimestre 2026).

**Demo en vivo:** https://locales-en-alquiler.vercel.app

---

## Integrantes

Tomas Goncalves Rei - 111405

---

## Qué hace

Cubre el ciclo mensual completo de una administración de alquileres:

- **Contratos:** alta, edición, renovación (comparando con el contrato anterior), baja anticipada y salida del local con devolución del depósito.
- **Actualización del alquiler:** por porcentaje fijo o por índice (IPC o ICL), cada cierta cantidad de meses según el contrato. Si falta cargar un índice, el cierre lo avisa.
- **Liquidación mensual:** alquiler vigente, componente variable sobre la facturación declarada, gastos comunes prorrateados entre los locales de cada grupo, servicios, arreglos y mora por deuda anterior.
- **Prorrateo por días** cuando un contrato empieza o termina a mitad de mes.
- **Cierre del mes:** calcula todas las liquidaciones de una vez. Un mes cerrado se puede reabrir y volver a cerrar.
- **Cobranzas:** pagos parciales, recibos numerados y liquidaciones en PDF, y avisos para mandar por mail o WhatsApp.
- **Rendición al propietario:** lo cobrado menos la comisión de la administración, con su PDF.
- **Cuentas separadas:** cada administración ve solo sus datos, con *Row Level Security* en Postgres y un test en la base que lo verifica.

Algunas reglas del negocio no están fijas en el código: la base de la comisión (sobre lo cobrado o lo facturado) y los índices IPC e ICL de cada mes se cargan desde la pantalla `/parametros`.

---

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend y backend | **Next.js** (App Router, *server actions*) · **React** · **TypeScript** · Tailwind CSS |
| Base de datos y autenticación | **Supabase** (Postgres con RLS) |
| PDFs | `@react-pdf/renderer` |
| Tests | **Vitest** (dominio) · **pgTAP** (aislamiento entre cuentas) |
| Hosting y CI | **Vercel** (deploy y *preview* por PR) · **GitHub Actions** (typecheck y tests) |

---

## Arquitectura

La regla que sostiene todo: **`lib/dominio` no importa nada de Supabase.**

- `lib/dominio/` es el motor de cálculo. Son funciones puras, cada una con sus tests: actualización, liquidación, prorrateo, mora, cierre, rendición, etc.
- `lib/db/` es el único lugar que habla con la base, y solo corre en el servidor.
- `app/` tiene las pantallas: leen con `lib/db`, calculan con `lib/dominio` y guardan con `lib/db`.

Así, la parte donde un error pasa desapercibido (un número que "parece razonable") se prueba sin base de datos y en milisegundos.

```
app/                  pantallas (App Router)
lib/
  dominio/            motor de cálculo: funciones puras con tests
  db/                 acceso a Supabase (solo servidor)
  formato.ts          pesos, porcentajes, nombres de mes
supabase/
  migrations/         el schema, migración por migración
  seed.sql            datos de ejemplo (ficticios)
  tests/              test de aislamiento entre cuentas (pgTAP)
scripts/
  preparar-demo.mts   cierra, cobra y rinde los meses anteriores usando el motor real
screens/              bocetos de las pantallas principales
```

---

## Bocetos

Los primeros bocetos de las pantallas, hechos antes de programar para validarlos con administradores:

| Lista de locales | Liquidación mensual |
| --- | --- |
| ![Lista de locales](screens/1a-lista-locales-admin.png) | ![Liquidación](screens/1c-liquidacion-admin.png) |
| **Contrato (administración)** | **Contrato (inquilino)** |
| ![Contrato](screens/1b-contrato-admin.png) | ![Contrato del inquilino](screens/1e-contrato-locatario.png) |

---

## Cómo levantarlo

Requisitos: Node.js (versión en `.nvmrc`), Docker y la CLI de Supabase (viene en las dependencias).

```bash
npm install
npm run db:start          # levanta Supabase local con Docker
cp .env.example .env.local
# completar .env.local con la URL y las claves que muestra "npm run db:status"
npm run db:reset          # aplica las migraciones, carga el seed y prepara la demo
npm run dev               # http://localhost:3000
```

Tests:

```bash
npm test                  # motor de cálculo y utilidades (Vitest)
npm run db:test           # aislamiento entre cuentas (pgTAP, con Supabase local)
```

Los datos de ejemplo (`supabase/seed.sql`) son ficticios.
