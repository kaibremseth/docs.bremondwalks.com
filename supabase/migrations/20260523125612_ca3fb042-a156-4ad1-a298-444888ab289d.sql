-- Restore EXECUTE on has_role for the auth roles. RLS policies invoke has_role()
-- as the calling role, so revoking EXECUTE silently broke every admin policy
-- (writes returned "new row violates row-level security policy"). The function
-- is SECURITY DEFINER with a locked search_path, so granting EXECUTE back is
-- safe — it only checks whether the caller is an admin.
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, anon;