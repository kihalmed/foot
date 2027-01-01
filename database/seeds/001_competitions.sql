insert into public.competitions(provider_code,name,enabled) values
('PL','Premier League',false),('PD','La Liga',false),('BL1','Bundesliga',false),
('SA','Serie A',false),('FL1','Ligue 1',false),('CL','UEFA Champions League',false),
('EL','UEFA Europa League',false),('WC','FIFA World Cup',false),('EC','UEFA European Championship',false)
on conflict(provider_code) do nothing;
-- Enable only codes actually available to your football-data.org account.
