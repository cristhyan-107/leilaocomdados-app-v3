# Backend Splitwise + Supabase

## Setup
1. `npm install`
2. Create `.env` with:
   - `SPLITWISE_CONSUMER_KEY`
   - `SPLITWISE_CONSUMER_SECRET`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_KEY`

## Scripts
- `npm run dev`: Run server locally (adjust script if needed for entry point).
- `npm run build`: Compile to `dist/`.
- `npm test`: Run tests with Vitest.

## Testing OAuth
Use the `/api/splitwise/auth` endpoint to start the flow.
