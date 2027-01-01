# Render deployment

1. Push this repository to GitHub.
2. In Render, choose **Blueprint** and connect the repository.
3. Render detects `render.yaml` and creates a Node web service.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the browser-safe Supabase values.
5. Set `FOOTBALL_DATA_TOKEN` to the server-only Football-Data.org token if you have one.
6. Deploy. The web service builds `dist`, serves the React app, and runs `/api/matches` and `/api/standings`.
7. Configure the deployed URL as an allowed redirect URL in Supabase Auth.

When `FOOTBALL_DATA_TOKEN` is absent, `/api/matches` uses the configured fallback match source and `/api/standings` is empty.

# Free deployment — Cloudflare Pages

1. Push this repository to a GitHub repository.
2. In Cloudflare Dashboard choose Workers & Pages → Create → Pages → Connect to Git.
3. Select the repository. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add browser variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Add `FOOTBALL_DATA_TOKEN` as a **secret**, not a plain frontend variable.
5. Deploy. Pages Functions in `/functions` are deployed with the site.
6. Add `Football-Live.com` as a custom domain in Pages and follow Cloudflare DNS instructions. Domain registration/renewal is paid separately.
7. Enforce HTTPS and configure the domain as an allowed redirect URL in Supabase Auth.

## Free limits and operational caveats
- Cloudflare Workers Free: 100,000 requests/day, with CPU/runtime and product-specific limits. Pages static asset delivery has separate terms; Pages Functions consume Workers quota.
- Supabase Free: 500 MB database, 1 GB file storage, 5 GB egress and project pause after a week of low activity. No automatic backups on Free; export backups manually.
- Football-Data.org Free: 12 competitions, delayed scores and schedules, fixtures/tables, 10 requests/minute. No live-score entitlement on the free plan.
- No free service promises unlimited traffic, storage, uptime or data rights.

## Backups
Use Supabase dashboard exports or `pg_dump` from a trusted local machine. Store encrypted copies somewhere you control. Free tier does not include automatic database backups.
