create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- Weekly scrape, Sunday 18:00 UTC (Monday 02:00 SGT).
-- Needs Vault secrets 'project_url' and 'cron_secret'.
select cron.schedule('scrape-' || job.name, job.at, format($job$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/scrape',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret',
      (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    body := %L::jsonb,
    timeout_milliseconds := 150000
  )
$job$, job.body))
from (values
  ('fairprice', '0 18 * * 0', '{"store":"fairprice"}'),
  ('ss-eggs',   '5 18 * * 0', '{"store":"shengsiong","category":"eggs"}'),
  ('ss-dairy',  '10 18 * * 0', '{"store":"shengsiong","category":"dairy-chilled-eggs"}'),
  ('ss-meat',   '15 18 * * 0', '{"store":"shengsiong","category":"meat-poultry-seafood"}'),
  ('ss-veg',    '20 18 * * 0', '{"store":"shengsiong","category":"vegetables"}'),
  ('ss-staple', '25 18 * * 0', '{"store":"shengsiong","category":"rice-noodles-pasta"}'),
  ('ss-cook',   '30 18 * * 0', '{"store":"shengsiong","category":"cooking-baking"}')
) as job(name, at, body);
