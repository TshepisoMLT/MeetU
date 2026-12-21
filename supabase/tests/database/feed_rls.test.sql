begin;

create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(24);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  is_sso_user, is_anonymous
) values
  ('10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'feed-author-public@test.local', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), false, false),
  ('10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'feed-author-private@test.local', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), false, false),
  ('10000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'feed-viewer@test.local', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), false, false);

update public.profiles
   set is_private = true
 where id = '10000000-0000-4000-8000-000000000002';

insert into public.posts (id, author_id, post_type, text_content)
values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'text', 'Public feed post'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'text', 'Private profile post');

select ok((select relrowsecurity from pg_class where oid = 'public.profiles'::regclass), 'RLS enabled on profiles');
select ok((select relrowsecurity from pg_class where oid = 'public.posts'::regclass), 'RLS enabled on posts');
select ok((select relrowsecurity from pg_class where oid = 'public.post_likes'::regclass), 'RLS enabled on post likes');
select ok((select relrowsecurity from pg_class where oid = 'public.post_reposts'::regclass), 'RLS enabled on post reposts');
select ok((select relrowsecurity from pg_class where oid = 'public.post_bookmarks'::regclass), 'RLS enabled on post bookmarks');
select ok((select relrowsecurity from pg_class where oid = 'public.comments'::regclass), 'RLS enabled on comments');
select ok((select relrowsecurity from pg_class where oid = 'public.comment_likes'::regclass), 'RLS enabled on comment likes');

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
select is((select count(*) from public.posts), 1::bigint, 'private-profile author can still read their own post');

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);

select is((select count(*) from public.posts), 1::bigint, 'another authenticated user cannot read private-profile posts');
select is((select count(*) from public.home_feed_posts), 1::bigint, 'the feed view excludes private-profile posts');

select lives_ok(
  'insert into public.post_likes (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  'authenticated user can like a visible public post'
);
select throws_ok(
  'insert into public.post_likes (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  '23505',
  'duplicate likes are rejected by the unique constraint'
);
select throws_ok(
  'insert into public.post_likes (post_id, user_id) values (''20000000-0000-4000-8000-000000000002'', ''10000000-0000-4000-8000-000000000003'')',
  '42501',
  'users cannot like posts on private profiles'
);
select throws_ok(
  'insert into public.post_likes (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000001'')',
  '42501',
  'users cannot create likes on behalf of another account'
);
select lives_ok(
  'insert into public.post_reposts (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  'authenticated user can repost a visible public post'
);
select throws_ok(
  'insert into public.post_reposts (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  '23505',
  'duplicate reposts are rejected by the unique constraint'
);
select lives_ok(
  'insert into public.post_bookmarks (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  'authenticated user can bookmark a visible public post'
);
select throws_ok(
  'insert into public.post_bookmarks (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  '23505',
  'duplicate bookmarks are rejected by the unique constraint'
);

select lives_ok(
  'insert into public.comments (id, post_id, author_id, body) values (''30000000-0000-4000-8000-000000000001'', ''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'', ''A public comment'')',
  'authenticated user can comment on a visible public post'
);
select throws_ok(
  'insert into public.comments (post_id, author_id, body) values (''20000000-0000-4000-8000-000000000002'', ''10000000-0000-4000-8000-000000000003'', ''A private post comment'')',
  '42501',
  'users cannot comment on posts from private profiles'
);
select throws_ok(
  'insert into public.comments (post_id, author_id, body) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000001'', ''Forged author'')',
  '42501',
  'users cannot create comments on behalf of another account'
);
select lives_ok(
  'insert into public.comment_likes (comment_id, user_id) values (''30000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  'authenticated user can like a visible comment'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select is(
  (select count(*) from public.post_bookmarks where user_id = '10000000-0000-4000-8000-000000000003'),
  0::bigint,
  'users cannot read another account bookmarks'
);

reset role;
set local role anon;
select throws_ok(
  'select * from public.posts',
  '42501',
  'anonymous users cannot read the feed tables'
);

select * from finish();
rollback;
