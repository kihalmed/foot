# Installation

1. Install Node.js 20 LTS or newer and Git.
2. Extract this project and run `npm install`.
3. Copy `.env.example` to `.env`.
4. Start locally with `npm run dev`.
5. Build with `npm run build`.

## Supabase setup
1. Create a Supabase Free project.
2. Open SQL Editor and execute `database/migrations/001_initial_schema.sql`.
3. Execute `database/seeds/001_competitions.sql`.
4. Copy Project URL and anon/publishable key into `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Create an admin user through Supabase Authentication.
6. Assign a role to that user from SQL Editor:
```sql
insert into public.user_roles(user_id,role_id)
select '<AUTH_USER_UUID>', id from public.roles where name='super_admin';
```
Never use the service-role key in frontend variables. Keep it out of Git.

## Football provider
Create a free account at https://www.football-data.org/ and configure the API token as a Cloudflare Pages secret named `FOOTBALL_DATA_TOKEN`. For local Functions testing use `.dev.vars` (never commit it):
```env
FOOTBALL_DATA_TOKEN=your_private_token
```
The free plan has delayed scores, not live scores. Confirm the current competition coverage and permitted use before enabling a competition. Add the required attribution visibly.
