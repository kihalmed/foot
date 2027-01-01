# Football API integration
The frontend calls `/api/matches` and `/api/standings`. Cloudflare Pages Functions add `FOOTBALL_DATA_TOKEN` server-side and normalize the upstream response. No token is bundled into frontend code.

The current free API plan provides delayed scores, fixtures, schedules and league tables. Match events, lineups, squads and deeper statistics are not part of the free package. The app does not invent these fields. Responses are cached to reduce API calls. If no token exists or the provider fails, the API returns an empty result and the UI explains the missing feed.

Before enabling a competition, check current coverage in the provider account and applicable terms. Attribution required: “Football data provided by the Football-Data.org API”.
