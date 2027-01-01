# Database
Apply migrations in filename order using Supabase SQL Editor or Supabase CLI. The initial migration creates normalized football, CMS, advertising, sponsorship, provider, rights, role and audit tables, indexes and RLS.

Public data reads are intentionally limited. Admin operations require role assignments and server/database policies. The initial policies provide an admin baseline; before production, add granular policies for writer, translator, editor, analyst and marketing manager capabilities, and test every policy using non-admin accounts.
