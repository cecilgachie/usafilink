# Open product decisions

Status: **Proposed** = my suggested default, awaiting your confirmation. Nothing here is final until marked **Decided**.
Items that touch money, safety or personal data should be checked with the right professional (lawyer, ODPC guidance) before launch.

| # | Decision | Proposed default | Blocks | Status |
|---|----------|------------------|--------|--------|
| 1 | Who triggers each status transition | Customer: cancel, confirm completion, dispute. Provider: accept/decline, start, mark done. Admin: any transition, but a reason is required and it is logged. All transitions go through one database function; clients never write `status` directly. | Sprint 4 | Proposed |
| 2 | ASSIGNED vs ACCEPTED vs CONFIRMED | ASSIGNED = offered to provider(s). ACCEPTED = a provider said yes. CONFIRMED = customer has been told provider, price and time are locked (and deposit paid, once M-Pesa exists). In the cash pilot, auto-confirm on accept. | Sprint 4 | Proposed |
| 3 | Matching | Pilot: broadcast to eligible providers (right category, zone and availability); first to accept wins, claimed atomically so two providers can't take one job; admin can override. Customer-picks-provider later. | Sprint 4 | Proposed |
| 4 | Cash commission | Each cash job creates a commission debt on the provider's ledger. Providers remit via M-Pesa on a fixed schedule (e.g. weekly); admin reconciles; overdue balance above a threshold pauses new offers. | Sprint 5 | Proposed |
| 5 | Cancellation and refunds | Stored as configurable policy data (time windows and fee in basis points), like commission rules. Starting point: free cancellation beyond a set notice window, fee shared fairly if the provider already travelled. Numbers to be set with real providers. | Sprint 4-5 | Proposed |
| 6 | Pricing model | One pricing unit per service: fixed, per hour, per kg, or per item. Amounts in minor units. **Awaiting your answer.** | Sprint 2 | Open |
| 7 | Service areas | Named zones (already in the schema). Providers pick the zones they cover. Polygons or radius later. | Sprint 2 | Proposed |
| 8 | Verification and retention | National ID plus selfie, two references; optional certificate of good conduct for in-home work. Private storage bucket, signed URLs only, admin-only access, consent recorded. Delete documents of rejected applicants after a fixed period. Check obligations under the Data Protection Act, 2019 (including ODPC registration) before pilot. | Sprint 2 | Proposed |
| 9 | Notification channels | In-app and email by default. SMS only for critical events (job offers to providers, reminders) via a local gateway such as Africa's Talking. WhatsApp later. | Sprint 4 | Proposed |
| 10 | Architecture | No Express. Supabase Edge Functions handle M-Pesa callbacks and server-side checks; Row Level Security plus database functions guard data. | Sprint 5 | Leaning decided (we are on Vite) |
| 11 | Language and connectivity | Swahili and English via i18n from Sprint 2 forms onward (database ready). Installable PWA, small bundles, cached catalogue, retry on poor networks. Provider screens kept light. | Sprint 2+ | Proposed |

## Already built in Sprint 1
- Commission is configurable data (`commission_rules`), not a constant.
- Multi-market: `markets` table with currency, locales, timezone, phone code.
- Roles are never accepted from the client.
