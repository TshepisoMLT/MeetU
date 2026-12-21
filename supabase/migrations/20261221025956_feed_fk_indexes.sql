-- Cover user-side foreign-key lookups for account deletion and interaction history.
create index post_likes_user_created_idx
  on public.post_likes (user_id, created_at desc);
create index post_reposts_user_created_idx
  on public.post_reposts (user_id, created_at desc);
create index comments_author_created_idx
  on public.comments (author_id, created_at desc);
create index comment_likes_user_created_idx
  on public.comment_likes (user_id, created_at desc);
