# Usafilink

Managed domestic-services marketplace. Pilot: Narok, Kenya.

## Setup
1. `npm install`
2. Create a Supabase project, then run `supabase/migrations/0001_foundation.sql` in the SQL editor.
3. `cp .env.example .env` and fill in the project URL and anon key.
4. Sign up in the app, then promote yourself to admin (last line of the migration).
5. `npm run dev`

## Design rules baked in
- **Commission is data.** `commission_rules` (basis points, append-only, per market/category). Bookings must snapshot the resolved rate at creation.
- **Multi-market.** `markets` holds currency, locales, timezone and phone code. Money is integer minor units plus a currency code.
- **Security lives in the database.** Route guards are for UX; Row Level Security is the enforcement. Roles are never accepted from the client.
# usafilink
