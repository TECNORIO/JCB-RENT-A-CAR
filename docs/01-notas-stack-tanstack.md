## Architecture

- Business modules live in `src/modules/<modulo>` (reservas, frota, clientes, pedidos, admin); data access goes through `queries.ts` queryOptions so the local `src/data` source can be swapped for the database without touching UI.
- Booking rules (min days, ages, cancellation) live in `src/modules/reservas/rules.ts` with tests; pricing in `pricing.ts` is a browser-side SIMULATION only and must move server-side when payments go live.
- All visible copy is European Portuguese and lives in `src/i18n/pt-PT.ts`, read through `t` from `@/i18n`, so EN/ES can be added later; vehicle records stay in `src/data`. Colours/fonts/radii come only from tokens in `src/styles.css`.
- External services sit behind adapters in `src/integrations/<area>` (`types.ts`, `mock.server.ts`, `index.server.ts`), imported only inside server handlers, so keys never reach the browser and suppliers can be swapped. Server functions/routes play the role of Edge Functions on this stack.
- Public forms validate with `src/modules/pedidos/schema.ts` on both sides and save through `src/lib/requests.functions.ts` into `contact_requests` (service role only), so no request is lost and none is publicly readable.
