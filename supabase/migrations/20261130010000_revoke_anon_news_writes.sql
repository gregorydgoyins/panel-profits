-- Defense in depth: pp_news_stories has RLS on with only a SELECT policy, so anon writes were already denied,
-- but the role still held INSERT/UPDATE/DELETE grants. The app writes news with the server (service) key.
revoke insert, update, delete on table public.pp_news_stories from anon;
