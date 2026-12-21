-- Derive interaction ownership from the verified Supabase Auth identity.
alter table public.post_likes
  alter column user_id set default auth.uid();
alter table public.post_reposts
  alter column user_id set default auth.uid();
alter table public.post_bookmarks
  alter column user_id set default auth.uid();
alter table public.comment_likes
  alter column user_id set default auth.uid();
alter table public.comments
  alter column author_id set default auth.uid();

-- Revoke table-wide INSERT and grant only the content foreign key columns.
-- Clients cannot submit another user's user_id or author_id, even before RLS checks.
revoke insert on public.post_likes, public.post_reposts,
  public.post_bookmarks, public.comment_likes, public.comments
  from authenticated;

grant insert (post_id) on public.post_likes to authenticated;
grant insert (post_id) on public.post_reposts to authenticated;
grant insert (post_id) on public.post_bookmarks to authenticated;
grant insert (comment_id) on public.comment_likes to authenticated;
grant insert (post_id, body) on public.comments to authenticated;
