# Security checklist
- Never commit `.env`, `.dev.vars`, API tokens or Supabase service-role keys.
- Use only Supabase anon/publishable key in browser.
- Keep provider tokens in Cloudflare secrets.
- RLS is enabled in the migration; review and test every policy before production.
- Use strong unique admin passwords and enable MFA in Supabase Auth settings.
- Add rate limits and spam controls before exposing forms.
- Validate uploads by MIME type, size and content; use private storage buckets where appropriate.
- Review legal pages, consent requirements, retention and access requests with qualified counsel.
