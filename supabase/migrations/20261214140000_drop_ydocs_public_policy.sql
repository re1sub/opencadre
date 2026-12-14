-- Scaffold leftover: a permissive policy for every role, so an anonymous
-- visitor could select, insert, update and delete every Yjs document, in every
-- workspace. The four "Members can ..." policies are the intended rules and
-- already cover reads and writes. Nothing in the app reads ydocs without a
-- session.

drop policy if exists "Everything public" on public.ydocs;
