-- MeetU first interactive Home feed foundation.
-- Supabase Auth is the sole identity provider. Private-profile posts are excluded
-- from the feed; authenticated users can interact only with posts visible to them.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null default 'MeetU User',
  avatar_url text,
  is_private boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,30}$')
);

create unique index profiles_username_lower_unique
  on public.profiles (lower(username));

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  post_type text not null check (post_type in ('text', 'image', 'video')),
  text_content text,
  caption text,
  status text not null default 'published' check (status in ('published', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint posts_content_shape check (
    (
      post_type = 'text'
      and text_content is not null
      and length(btrim(text_content)) between 1 and 5000
      and caption is null
    )
    or (
      post_type in ('image', 'video')
      and text_content is null
      and (caption is null or length(btrim(caption)) <= 2200)
    )
  )
);

create index posts_feed_order_idx
  on public.posts (created_at desc, id desc)
  where status = 'published';
create index posts_author_created_idx
  on public.posts (author_id, created_at desc, id desc);

create table public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  media_type text not null check (media_type in ('image', 'video')),
  storage_path text not null unique,
  position smallint not null default 0 check (position >= 0),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  duration_seconds numeric(8, 2) check (duration_seconds is null or duration_seconds > 0),
  alt_text text,
  created_at timestamptz not null default now(),
  constraint post_media_duration_shape check (
    (media_type = 'image' and duration_seconds is null)
    or (media_type = 'video' and duration_seconds is not null)
  ),
  constraint post_media_position_unique unique (post_id, position)
);

create unique index post_media_one_video_per_post
  on public.post_media (post_id)
  where media_type = 'video';

create table public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index post_likes_post_created_idx on public.post_likes (post_id, created_at desc);

create table public.post_reposts (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index post_reposts_post_created_idx on public.post_reposts (post_id, created_at desc);

create table public.post_bookmarks (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index post_bookmarks_user_created_idx on public.post_bookmarks (user_id, created_at desc);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index comments_post_created_idx
  on public.comments (post_id, created_at desc, id desc)
  where deleted_at is null;

create table public.comment_likes (
  comment_id uuid not null references public.comments (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'meetu_' || left(replace(new.id::text, '-', ''), 10),
    'MeetU User'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

-- Backfill any accounts that existed before this migration was applied.
insert into public.profiles (id, username, display_name)
select
  u.id,
  'meetu_' || left(replace(u.id::text, '-', ''), 10),
  'MeetU User'
from auth.users u
on conflict (id) do nothing;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function private.set_updated_at();
create trigger comments_set_updated_at
  before update on public.comments
  for each row execute function private.set_updated_at();

create or replace function private.enforce_post_media_type()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  parent_post_type text;
begin
  select p.post_type
    into parent_post_type
    from public.posts p
   where p.id = new.post_id;

  if parent_post_type is null then
    raise exception 'Post does not exist';
  end if;

  if parent_post_type <> new.media_type then
    raise exception 'Media type must match the parent post type';
  end if;

  return new;
end;
$$;

create trigger post_media_type_matches_post
  before insert or update of post_id, media_type on public.post_media
  for each row execute function private.enforce_post_media_type();

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_media enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_reposts enable row level security;
alter table public.post_bookmarks enable row level security;
alter table public.comments enable row level security;
alter table public.comment_likes enable row level security;

-- Explicitly remove inherited/default API privileges before granting the minimum.
revoke all on public.profiles, public.posts, public.post_media,
  public.post_likes, public.post_reposts, public.post_bookmarks,
  public.comments, public.comment_likes
  from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant update (username, display_name, avatar_url, is_private)
  on public.profiles to authenticated;

grant select on public.posts, public.post_media to authenticated;
grant select, insert, delete on public.post_likes to authenticated;
grant select, insert, delete on public.post_reposts to authenticated;
grant select, insert, delete on public.post_bookmarks to authenticated;
grant select, insert, delete on public.comments to authenticated;
grant update (body, deleted_at) on public.comments to authenticated;
grant select, insert, delete on public.comment_likes to authenticated;

create policy profiles_read_authenticated
  on public.profiles for select to authenticated
  using ((select auth.uid()) is not null);

create policy profiles_update_own
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy posts_read_visible
  on public.posts for select to authenticated
  using (
    author_id = (select auth.uid())
    or (
      status = 'published'
      and exists (
        select 1
          from public.profiles p
         where p.id = posts.author_id
           and p.is_private = false
      )
    )
  );

create policy post_media_read_visible
  on public.post_media for select to authenticated
  using (
    exists (
      select 1 from public.posts p
       where p.id = post_media.post_id
    )
  );

create policy post_likes_read_visible
  on public.post_likes for select to authenticated
  using (
    exists (select 1 from public.posts p where p.id = post_likes.post_id)
  );
create policy post_likes_insert_own
  on public.post_likes for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_likes.post_id)
  );
create policy post_likes_delete_own
  on public.post_likes for delete to authenticated
  using (user_id = (select auth.uid()));

create policy post_reposts_read_visible
  on public.post_reposts for select to authenticated
  using (
    exists (select 1 from public.posts p where p.id = post_reposts.post_id)
  );
create policy post_reposts_insert_own
  on public.post_reposts for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_reposts.post_id)
  );
create policy post_reposts_delete_own
  on public.post_reposts for delete to authenticated
  using (user_id = (select auth.uid()));

create policy post_bookmarks_read_own
  on public.post_bookmarks for select to authenticated
  using (user_id = (select auth.uid()));
create policy post_bookmarks_insert_own
  on public.post_bookmarks for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_bookmarks.post_id)
  );
create policy post_bookmarks_delete_own
  on public.post_bookmarks for delete to authenticated
  using (user_id = (select auth.uid()));

create policy comments_read_visible
  on public.comments for select to authenticated
  using (
    deleted_at is null
    and exists (select 1 from public.posts p where p.id = comments.post_id)
  );
create policy comments_insert_own
  on public.comments for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = comments.post_id)
  );
create policy comments_update_own
  on public.comments for update to authenticated
  using (
    author_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = comments.post_id)
  )
  with check (
    author_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = comments.post_id)
  );
create policy comments_delete_own
  on public.comments for delete to authenticated
  using (author_id = (select auth.uid()));

create policy comment_likes_read_visible
  on public.comment_likes for select to authenticated
  using (
    exists (select 1 from public.comments c where c.id = comment_likes.comment_id)
  );
create policy comment_likes_insert_own
  on public.comment_likes for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.comments c where c.id = comment_likes.comment_id)
  );
create policy comment_likes_delete_own
  on public.comment_likes for delete to authenticated
  using (user_id = (select auth.uid()));

create view public.home_feed_posts
with (security_invoker = true)
as
select
  p.id,
  p.post_type,
  p.author_id,
  p.created_at,
  p.text_content,
  p.caption,
  jsonb_build_object(
    'id', author.id,
    'username', author.username,
    'display_name', author.display_name,
    'avatar_url', author.avatar_url
  ) as author,
  (
    select count(*)::integer
      from public.post_likes pl
     where pl.post_id = p.id
  ) as like_count,
  (
    select count(*)::integer
      from public.post_reposts pr
     where pr.post_id = p.id
  ) as repost_count,
  (
    select count(*)::integer
      from public.comments c
     where c.post_id = p.id
       and c.deleted_at is null
  ) as comment_count,
  exists (
    select 1 from public.post_likes pl
     where pl.post_id = p.id
       and pl.user_id = (select auth.uid())
  ) as liked_by_current_user,
  exists (
    select 1 from public.post_reposts pr
     where pr.post_id = p.id
       and pr.user_id = (select auth.uid())
  ) as reposted_by_current_user,
  exists (
    select 1 from public.post_bookmarks pb
     where pb.post_id = p.id
       and pb.user_id = (select auth.uid())
  ) as bookmarked_by_current_user,
  coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', like_rows.user_id,
        'username', like_rows.username,
        'avatar_url', like_rows.avatar_url
      )
      order by like_rows.created_at desc
    )
    from (
      select pl.user_id, pl.created_at, liker.username, liker.avatar_url
        from public.post_likes pl
        join public.profiles liker on liker.id = pl.user_id
       where pl.post_id = p.id
       order by pl.created_at desc
       limit 3
    ) like_rows
  ), '[]'::jsonb) as likes_preview,
  coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', pm.id,
        'media_type', pm.media_type,
        'storage_path', pm.storage_path,
        'position', pm.position,
        'width', pm.width,
        'height', pm.height,
        'duration_seconds', pm.duration_seconds,
        'alt_text', pm.alt_text
      )
      order by pm.position
    )
      from public.post_media pm
     where pm.post_id = p.id
  ), '[]'::jsonb) as media,
  case when latest_comment.id is null then null else
    jsonb_build_object(
      'id', latest_comment.id,
      'body', latest_comment.body,
      'created_at', latest_comment.created_at,
      'author', jsonb_build_object(
        'id', latest_comment.author_id,
        'username', latest_comment.username,
        'display_name', latest_comment.display_name,
        'avatar_url', latest_comment.avatar_url
      ),
      'like_count', latest_comment.like_count,
      'liked_by_current_user', latest_comment.liked_by_current_user
    )
  end as latest_comment
from public.posts p
join public.profiles author on author.id = p.author_id
left join lateral (
  select
    c.id,
    c.author_id,
    c.body,
    c.created_at,
    commenter.username,
    commenter.display_name,
    commenter.avatar_url,
    (
      select count(*)::integer
        from public.comment_likes cl
       where cl.comment_id = c.id
    ) as like_count,
    exists (
      select 1 from public.comment_likes cl
       where cl.comment_id = c.id
         and cl.user_id = (select auth.uid())
    ) as liked_by_current_user
  from public.comments c
  join public.profiles commenter on commenter.id = c.author_id
  where c.post_id = p.id
    and c.deleted_at is null
  order by c.created_at desc, c.id desc
  limit 1
) latest_comment on true
where p.status = 'published'
  and author.is_private = false;

revoke all on public.home_feed_posts from public, anon, authenticated;
grant select on public.home_feed_posts to authenticated;
