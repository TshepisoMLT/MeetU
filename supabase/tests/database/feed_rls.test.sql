begin;

create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

create temp table test_results (result text);
grant insert, select on pg_temp.test_results to authenticated, anon;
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

insert into pg_temp.test_results values (ok((select relrowsecurity from pg_class where oid = 'public.profiles'::regclass), 'RLS enabled on profiles'));
insert into pg_temp.test_results values (ok((select relrowsecurity from pg_class where oid = 'public.posts'::regclass), 'RLS enabled on posts'));
insert into pg_temp.test_results values (ok((select relrowsecurity from pg_class where oid = 'public.post_likes'::regclass), 'RLS enabled on post likes'));
insert into pg_temp.test_results values (ok((select relrowsecurity from pg_class where oid = 'public.post_reposts'::regclass), 'RLS enabled on post reposts'));
insert into pg_temp.test_results values (ok((select relrowsecurity from pg_class where oid = 'public.post_bookmarks'::regclass), 'RLS enabled on post bookmarks'));
insert into pg_temp.test_results values (ok((select relrowsecurity from pg_class where oid = 'public.comments'::regclass), 'RLS enabled on comments'));
insert into pg_temp.test_results values (ok((select relrowsecurity from pg_class where oid = 'public.comment_likes'::regclass), 'RLS enabled on comment likes'));

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
insert into pg_temp.test_results values (is((select count(*) from public.posts), 2::bigint, 'private-profile author can read their own post and public posts'));

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);

insert into pg_temp.test_results values (is((select count(*) from public.posts), 1::bigint, 'another authenticated user cannot read private-profile posts'));
insert into pg_temp.test_results values (is((select count(*) from public.home_feed_posts), 1::bigint, 'the feed view excludes private-profile posts'));

insert into pg_temp.test_results values (lives_ok(
  'insert into public.post_likes (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  'authenticated user can like a visible public post'
));
insert into pg_temp.test_results values (throws_ok(
  'insert into public.post_likes (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  '23505',
  null,
  'duplicate likes are rejected by the unique constraint'
));
insert into pg_temp.test_results values (throws_ok(
  'insert into public.post_likes (post_id, user_id) values (''20000000-0000-4000-8000-000000000002'', ''10000000-0000-4000-8000-000000000003'')',
  '42501',
  null,
  'users cannot like posts on private profiles'
));
insert into pg_temp.test_results values (throws_ok(
  'insert into public.post_likes (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000001'')',
  '42501',
  null,
  'users cannot create likes on behalf of another account'
));
insert into pg_temp.test_results values (lives_ok(
  'insert into public.post_reposts (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  'authenticated user can repost a visible public post'
));
insert into pg_temp.test_results values (throws_ok(
  'insert into public.post_reposts (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  '23505',
  null,
  'duplicate reposts are rejected by the unique constraint'
));
insert into pg_temp.test_results values (lives_ok(
  'insert into public.post_bookmarks (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  'authenticated user can bookmark a visible public post'
));
insert into pg_temp.test_results values (throws_ok(
  'insert into public.post_bookmarks (post_id, user_id) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  '23505',
  null,
  'duplicate bookmarks are rejected by the unique constraint'
));

insert into pg_temp.test_results values (lives_ok(
  'insert into public.comments (id, post_id, author_id, body) values (''30000000-0000-4000-8000-000000000001'', ''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'', ''A public comment'')',
  'authenticated user can comment on a visible public post'
));
insert into pg_temp.test_results values (throws_ok(
  'insert into public.comments (post_id, author_id, body) values (''20000000-0000-4000-8000-000000000002'', ''10000000-0000-4000-8000-000000000003'', ''A private post comment'')',
  '42501',
  null,
  'users cannot comment on posts from private profiles'
));
insert into pg_temp.test_results values (throws_ok(
  'insert into public.comments (post_id, author_id, body) values (''20000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000001'', ''Forged author'')',
  '42501',
  null,
  'users cannot create comments on behalf of another account'
));
insert into pg_temp.test_results values (lives_ok(
  'insert into public.comment_likes (comment_id, user_id) values (''30000000-0000-4000-8000-000000000001'', ''10000000-0000-4000-8000-000000000003'')',
  'authenticated user can like a visible comment'
));

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
insert into pg_temp.test_results values (is(
  (select count(*) from public.post_bookmarks where user_id = '10000000-0000-4000-8000-000000000003'),
  0::bigint,
  'users cannot read another account bookmarks'
));

reset role;
set local role anon;
insert into pg_temp.test_results values (throws_ok(
  'select * from public.posts',
  '42501',
  null,
  'anonymous users cannot read the feed tables'
));

insert into pg_temp.test_results values (finish());
select result from pg_temp.test_results;
rollback;
