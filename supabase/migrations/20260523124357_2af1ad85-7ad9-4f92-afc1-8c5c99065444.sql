
-- 1. Restrict EXECUTE on has_role definer function
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM authenticated;
-- RLS policy evaluation still works because it runs with definer privileges internally.

-- 2. Drop broad public SELECT (listing) policies on storage.objects for our public buckets.
-- Public file URLs continue to work via the storage render endpoint (bucket.public = true).
DROP POLICY IF EXISTS "Public can view generated thumbnail files" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Public read tour thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Public read filming tips" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view tour thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view filming tips" ON storage.objects;
DROP POLICY IF EXISTS "Public can read tour-thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Public can read filming-tips" ON storage.objects;
